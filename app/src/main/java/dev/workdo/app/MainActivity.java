package dev.workdo.app;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebMessageCompat;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
    private static final String KILO_ENDPOINT = "https://ai-gateway.kilo.ai/api/v1/chat/completions";
    private static final String KILO_MODEL = "nvidia/nemotron-3-ultra-550b-a55b:free";
    private static final int MAX_REQUEST_BYTES = 1024 * 1024;
    private static final int MAX_RESPONSE_BYTES = 2 * 1024 * 1024;

    private WebView webView;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final ExecutorService modelExecutor = Executors.newFixedThreadPool(2);

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.rgb(248, 249, 252));
        getWindow().setNavigationBarColor(Color.rgb(248, 249, 252));
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
        );

        webView = new WebView(this);
        webView.setBackgroundColor(Color.rgb(248, 249, 252));
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, android.webkit.WebResourceRequest request) {
                Uri uri = request.getUrl();
                return !"file".equals(uri.getScheme()) || uri.getPath() == null
                    || !uri.getPath().startsWith("/android_asset/site/");
            }
        });
        webView.setWebChromeClient(new WebChromeClient());
        setContentView(webView);
        installKiloBridge();
        webView.loadUrl("file:///android_asset/site/index.html");
    }

    private void installKiloBridge() {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) return;
        WebViewCompat.addWebMessageListener(
            webView,
            "WorkDoNative",
            Collections.singleton("*"),
            new WebViewCompat.WebMessageListener() {
                @Override
                public void onPostMessage(
                    WebView view,
                    WebMessageCompat message,
                    Uri sourceOrigin,
                    boolean isMainFrame,
                    JavaScriptReplyProxy replyProxy
                ) {
                    String requestId = "";
                    try {
                        if (!isMainFrame || sourceOrigin == null || !"null".equals(sourceOrigin.toString())) {
                            throw new SecurityException("Only the packaged WorkDo main page can use this bridge.");
                        }
                        JSONObject envelope = new JSONObject(message.getData());
                        requestId = envelope.optString("id", "");
                        if (!requestId.matches("[A-Za-z0-9_-]{1,80}")) {
                            throw new IllegalArgumentException("Invalid request identifier.");
                        }
                        if (!"kilo".equals(envelope.optString("type"))) {
                            throw new IllegalArgumentException("Unsupported native request.");
                        }
                        JSONObject body = envelope.getJSONObject("body");
                        validateKiloBody(body);
                        final String id = requestId;
                        final String requestBody = body.toString();
                        modelExecutor.execute(() -> {
                            JSONObject result = performKiloRequest(id, requestBody);
                            String serialized = result.toString();
                            mainHandler.post(() -> {
                                try {
                                    replyProxy.postMessage(serialized);
                                } catch (Exception ignored) {
                                    // The page may have navigated away while the request was running.
                                }
                            });
                        });
                    } catch (Exception error) {
                        String response = makeReply(requestId, false, 0, errorBody(error));
                        replyProxy.postMessage(response);
                    }
                }
            }
        );
    }

    private void validateKiloBody(JSONObject body) throws JSONException {
        if (!KILO_MODEL.equals(body.optString("model"))) {
            throw new IllegalArgumentException("Only the configured Kilo free model is permitted.");
        }
        JSONArray messages = body.optJSONArray("messages");
        if (messages == null || messages.length() == 0 || messages.length() > 100) {
            throw new IllegalArgumentException("The model request must contain between 1 and 100 messages.");
        }
        int totalChars = 0;
        for (int i = 0; i < messages.length(); i++) {
            JSONObject message = messages.optJSONObject(i);
            if (message == null) throw new IllegalArgumentException("Invalid model message.");
            String role = message.optString("role", "");
            if (!"system".equals(role) && !"user".equals(role) && !"assistant".equals(role)) {
                throw new IllegalArgumentException("Unsupported message role.");
            }
            Object content = message.opt("content");
            if (!(content instanceof String)) throw new IllegalArgumentException("Model message content must be text.");
            totalChars += ((String) content).length();
            if (totalChars > 750000) throw new IllegalArgumentException("Model prompt is too large.");
        }
        if (body.toString().getBytes(StandardCharsets.UTF_8).length > MAX_REQUEST_BYTES) {
            throw new IllegalArgumentException("Model request exceeds the 1 MB app limit.");
        }
    }

    private JSONObject performKiloRequest(String requestId, String requestBody) {
        HttpURLConnection connection = null;
        try {
            URL url = new URL(KILO_ENDPOINT);
            connection = (HttpURLConnection) url.openConnection();
            connection.setRequestMethod("POST");
            connection.setConnectTimeout(20000);
            connection.setReadTimeout(90000);
            connection.setUseCaches(false);
            connection.setDoInput(true);
            connection.setDoOutput(true);
            connection.setRequestProperty("Content-Type", "application/json");
            connection.setRequestProperty("Accept", "application/json");
            byte[] bytes = requestBody.getBytes(StandardCharsets.UTF_8);
            if (bytes.length > MAX_REQUEST_BYTES) throw new IOException("Model request exceeds the 1 MB app limit.");
            try (OutputStream output = connection.getOutputStream()) {
                output.write(bytes);
            }
            int status = connection.getResponseCode();
            InputStream stream = status >= 400 ? connection.getErrorStream() : connection.getInputStream();
            String body = stream == null ? "" : readBounded(stream, MAX_RESPONSE_BYTES);
            return makeReply(requestId, status >= 200 && status < 300, status, body);
        } catch (Exception error) {
            return makeReply(requestId, false, 0, errorBody(error));
        } finally {
            if (connection != null) connection.disconnect();
        }
    }

    private String readBounded(InputStream input, int limit) throws IOException {
        try (InputStream stream = input; ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192];
            int total = 0;
            int read;
            while ((read = stream.read(buffer)) != -1) {
                total += read;
                if (total > limit) throw new IOException("Kilo response exceeded the app's 2 MB response limit.");
                output.write(buffer, 0, read);
            }
            return new String(output.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    private String errorBody(Exception error) {
        String message = error.getMessage() == null ? "Native Kilo request failed." : error.getMessage();
        return "{\"error\":{\"message\":" + JSONObject.quote(message) + "}}";
    }

    private String makeReply(String id, boolean ok, int status, String body) {
        JSONObject reply = new JSONObject();
        try {
            reply.put("id", id);
            reply.put("ok", ok);
            reply.put("status", status);
            reply.put("body", body);
        } catch (JSONException ignored) {
            return "{\"id\":\"\",\"ok\":false,\"status\":0,\"body\":\"Native bridge error\"}";
        }
        return reply.toString();
    }

    @Override
    protected void onDestroy() {
        modelExecutor.shutdownNow();
        if (webView != null) {
            webView.stopLoading();
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }
}
