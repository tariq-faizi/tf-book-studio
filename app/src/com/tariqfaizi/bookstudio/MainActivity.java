package com.tariqfaizi.bookstudio;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.print.PdfMaker;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.util.Base64;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Map;

/**
 * TF Book Studio — a thin native shell. The whole studio (HTML/CSS/JS/fonts) is in assets and runs offline.
 * This class provides: durable file storage for books, file pickers for backup/restore and pictures,
 * PDF export through the WebView print adapter, sharing, and a small allow-listed downloader for optional online extras.
 */
public class MainActivity extends Activity {
    private static final int REQ_CHOOSER = 11, REQ_SAVE_TEXT = 12, REQ_PICK_TEXT = 13, REQ_SAVE_PDF = 14;
    private static final long MAX_DOWNLOAD = 12L * 1024 * 1024, MAX_IMPORT = 80L * 1024 * 1024;

    private WebView web;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private ValueCallback<Uri[]> chooserCb;
    private String pendingId, pendingText, pickedText;
    private File lastPdf;
    private final Map<String, String> downloads = new HashMap<String, String>();

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setLayoutParams(new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowFileAccessFromFileURLs(true);          // bundled fonts and scripts are loaded from the assets folder
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setTextZoom(100);                              // keep book pages exactly to scale
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setLoadWithOverviewMode(false);
        s.setUseWideViewPort(false);
        s.setMediaPlaybackRequiresUserGesture(true);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);

        web.addJavascriptInterface(new Bridge(), "Android");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !"file".equals(r.getUrl().getScheme());   // never navigate away from the app
            }
            @SuppressWarnings("deprecation")
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
                return url == null || !url.startsWith("file:");
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (chooserCb != null) chooserCb.onReceiveValue(null);
                chooserCb = cb;
                try {
                    Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("image/*");
                    startActivityForResult(Intent.createChooser(i, "Picture"), REQ_CHOOSER);
                } catch (Throwable t) {
                    chooserCb = null;
                    return false;
                }
                return true;
            }
        });
        if (state != null) web.restoreState(state);
        else web.loadUrl("file:///android_asset/index.html");
    }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    @Override public void onBackPressed() {
        web.evaluateJavascript("(window.BS&&BS.back)?BS.back():false", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) { if (!"true".equals(v)) finish(); }
        });
    }

    @Override protected void onPause() {
        try { web.evaluateJavascript("try{BS.ui._flushEditor&&BS.ui._flushEditor();BS.ui.flushBook&&BS.ui.flushBook()}catch(e){}", null); } catch (Throwable ignored) {}
        super.onPause();
    }

    @Override protected void onDestroy() {
        try { web.destroy(); } catch (Throwable ignored) {}
        super.onDestroy();
    }

    /* ---------- results from the system pickers ---------- */
    @Override protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        Uri uri = (res == RESULT_OK && data != null) ? data.getData() : null;
        if (req == REQ_CHOOSER) {
            if (chooserCb != null) { chooserCb.onReceiveValue(uri != null ? new Uri[]{uri} : null); chooserCb = null; }
            return;
        }
        final String id = pendingId; pendingId = null;
        if (id == null) return;
        if (req == REQ_SAVE_TEXT) {
            boolean ok = false;
            if (uri != null && pendingText != null) {
                try {
                    OutputStream o = getContentResolver().openOutputStream(uri, "w");
                    o.write(pendingText.getBytes("UTF-8")); o.close(); ok = true;
                } catch (Throwable ignored) {}
            }
            pendingText = null;
            callback(id, ok, null);
        } else if (req == REQ_PICK_TEXT) {
            boolean ok = false;
            if (uri != null) {
                try {
                    InputStream in = getContentResolver().openInputStream(uri);
                    byte[] b = readAll(in, MAX_IMPORT); in.close();
                    pickedText = new String(b, "UTF-8"); ok = true;
                } catch (Throwable ignored) {}
            }
            callback(id, ok, null);
        } else if (req == REQ_SAVE_PDF) {
            boolean ok = false;
            if (uri != null && lastPdf != null && lastPdf.isFile()) {
                try {
                    InputStream in = new FileInputStream(lastPdf);
                    OutputStream o = getContentResolver().openOutputStream(uri, "w");
                    byte[] buf = new byte[65536]; int n;
                    while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
                    o.close(); in.close(); ok = true;
                } catch (Throwable ignored) {}
            }
            callback(id, ok, null);
        }
    }

    private static byte[] readAll(InputStream in, long max) throws Exception {
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        byte[] buf = new byte[65536]; int n; long total = 0;
        while ((n = in.read(buf)) > 0) { total += n; if (total > max) throw new Exception("too large"); bo.write(buf, 0, n); }
        return bo.toByteArray();
    }

    private void callback(final String id, final boolean ok, final String data) {
        ui.post(new Runnable() { @Override public void run() {
            try {
                web.evaluateJavascript("BS.native._cb(" + JSONObject.quote(id) + "," + (ok ? "true" : "false") + "," + (data == null ? "null" : JSONObject.quote(data)) + ")", null);
            } catch (Throwable ignored) {}
        }});
    }

    /* ---------- book storage: one small file per key, inside the app's private folder ---------- */
    private File storeDir() { File d = new File(getFilesDir(), "store"); if (!d.isDirectory()) d.mkdirs(); return d; }
    private static String safeKey(String k) { return k == null ? "_" : k.replaceAll("[^A-Za-z0-9_\\-]", "_"); }

    private static PrintAttributes attrs(int wMils, int hMils) {
        if (wMils < 1000) wMils = 5827; if (hMils < 1000) hMils = 8268;
        return new PrintAttributes.Builder()
                .setMediaSize(new PrintAttributes.MediaSize("tfbook", "Book page", wMils, hMils))
                .setResolution(new PrintAttributes.Resolution("pdf", "pdf", 600, 600))
                .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
                .build();
    }
    private static String safeFile(String name) {
        String n = name == null ? "" : name.replaceAll("[\\\\/:*?\"<>|\\n\\r\\t]", " ").trim();
        if (n.length() > 60) n = n.substring(0, 60).trim();
        return n.length() == 0 ? "book" : n;
    }
    private static boolean hostAllowed(String h) {
        return "cdn.jsdelivr.net".equals(h) || "raw.githubusercontent.com".equals(h) || "picsum.photos".equals(h) || "fastly.picsum.photos".equals(h);
    }

    public class Bridge {
        @JavascriptInterface public String kvGet(String key) {
            File f = new File(storeDir(), safeKey(key));
            if (!f.isFile()) return null;
            try { InputStream in = new FileInputStream(f); byte[] b = readAll(in, Long.MAX_VALUE); in.close(); return new String(b, "UTF-8"); }
            catch (Throwable t) { return null; }
        }
        @JavascriptInterface public boolean kvSet(String key, String value) {
            File dir = storeDir(), f = new File(dir, safeKey(key)), tmp = new File(dir, safeKey(key) + ".tmp~");
            try {
                FileOutputStream o = new FileOutputStream(tmp);
                o.write((value == null ? "" : value).getBytes("UTF-8"));
                o.flush(); try { o.getFD().sync(); } catch (Throwable ignored) {}
                o.close();
                if (!tmp.renameTo(f)) { f.delete(); if (!tmp.renameTo(f)) return false; }
                return true;
            } catch (Throwable t) { tmp.delete(); return false; }
        }
        @JavascriptInterface public void kvDel(String key) { new File(storeDir(), safeKey(key)).delete(); }
        @JavascriptInterface public String kvKeys(String prefix) {
            JSONArray a = new JSONArray();
            String[] names = storeDir().list();
            if (names != null) for (String n : names) if (!n.endsWith(".tmp~") && (prefix == null || n.startsWith(prefix))) a.put(n);
            return a.toString();
        }
        @JavascriptInterface public void toast(final String m) {
            ui.post(new Runnable() { @Override public void run() { Toast.makeText(MainActivity.this, m, Toast.LENGTH_SHORT).show(); } });
        }
        @JavascriptInterface public void exit() { ui.post(new Runnable() { @Override public void run() { finish(); } }); }

        /* backup: the user chooses where the file goes (Storage Access Framework, no storage permission needed) */
        @JavascriptInterface public void saveText(final String id, final String name, final String mime, final String text) {
            ui.post(new Runnable() { @Override public void run() {
                try {
                    pendingId = id; pendingText = text;
                    Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType(mime == null ? "application/json" : mime);
                    i.putExtra(Intent.EXTRA_TITLE, name);
                    startActivityForResult(i, REQ_SAVE_TEXT);
                } catch (Throwable t) { pendingId = null; pendingText = null; callback(id, false, null); }
            }});
        }
        @JavascriptInterface public void pickText(final String id) {
            ui.post(new Runnable() { @Override public void run() {
                try {
                    pendingId = id;
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("*/*");
                    startActivityForResult(i, REQ_PICK_TEXT);
                } catch (Throwable t) { pendingId = null; callback(id, false, null); }
            }});
        }
        @JavascriptInterface public String takePicked() { String t = pickedText; pickedText = null; return t; }

        /* optional online extras: fonts and cover photos from public, allow-listed hosts only */
        @JavascriptInterface public void download(final String id, final String url) {
            new Thread(new Runnable() { @Override public void run() {
                HttpURLConnection c = null;
                try {
                    URL u = new URL(url);
                    for (int hop = 0; hop < 5; hop++) {
                        if (!"https".equals(u.getProtocol()) || !hostAllowed(u.getHost())) throw new Exception("host not allowed");
                        c = (HttpURLConnection) u.openConnection();
                        c.setInstanceFollowRedirects(false);
                        c.setConnectTimeout(15000); c.setReadTimeout(30000);
                        c.setRequestProperty("User-Agent", "TFBookStudio/1.1");
                        int code = c.getResponseCode();
                        if (code >= 300 && code < 400) {
                            String loc = c.getHeaderField("Location");
                            c.disconnect(); c = null;
                            if (loc == null) throw new Exception("redirect");
                            u = new URL(u, loc);
                            continue;
                        }
                        if (code != 200) throw new Exception("http " + code);
                        InputStream in = c.getInputStream();
                        byte[] b = readAll(in, MAX_DOWNLOAD); in.close();
                        synchronized (downloads) { downloads.put(id, Base64.encodeToString(b, Base64.NO_WRAP)); }
                        callback(id, true, null);
                        return;
                    }
                    throw new Exception("too many redirects");
                } catch (Throwable t) {
                    callback(id, false, String.valueOf(t.getMessage()));
                } finally {
                    if (c != null) try { c.disconnect(); } catch (Throwable ignored) {}
                }
            }}).start();
        }
        @JavascriptInterface public String takeDownload(String id) { synchronized (downloads) { return downloads.remove(id); } }

        /* PDF: the pages are already laid out in the page (print styles); write them straight to a file */
        @JavascriptInterface public void makePdf(final String id, final String name, final int wMils, final int hMils) {
            ui.post(new Runnable() { @Override public void run() {
                try {
                    File dir = new File(getCacheDir(), "exports");
                    if (!dir.isDirectory()) dir.mkdirs();
                    File[] old = dir.listFiles();
                    if (old != null) for (File f : old) f.delete();
                    final File out = new File(dir, safeFile(name) + ".pdf");
                    PrintDocumentAdapter ad = web.createPrintDocumentAdapter(safeFile(name));
                    PdfMaker.write(ad, attrs(wMils, hMils), out, new PdfMaker.Done() {
                        @Override public void result(boolean ok, String message) {
                            lastPdf = ok ? out : null;
                            callback(id, ok, message);
                        }
                    });
                } catch (Throwable t) {
                    callback(id, false, String.valueOf(t));
                }
            }});
        }
        @JavascriptInterface public void savePdf(final String id) {
            ui.post(new Runnable() { @Override public void run() {
                try {
                    if (lastPdf == null || !lastPdf.isFile()) { callback(id, false, null); return; }
                    pendingId = id;
                    Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("application/pdf");
                    i.putExtra(Intent.EXTRA_TITLE, lastPdf.getName());
                    startActivityForResult(i, REQ_SAVE_PDF);
                } catch (Throwable t) { pendingId = null; callback(id, false, null); }
            }});
        }
        @JavascriptInterface public void sharePdf() {
            ui.post(new Runnable() { @Override public void run() {
                try {
                    if (lastPdf == null || !lastPdf.isFile()) return;
                    Uri uri = new Uri.Builder().scheme("content").authority(BookFileProvider.AUTHORITY).appendPath(lastPdf.getName()).build();
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("application/pdf");
                    i.putExtra(Intent.EXTRA_STREAM, uri);
                    i.putExtra(Intent.EXTRA_SUBJECT, lastPdf.getName());
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(Intent.createChooser(i, lastPdf.getName()));
                } catch (Throwable t) {
                    Toast.makeText(MainActivity.this, "Share failed", Toast.LENGTH_SHORT).show();
                }
            }});
        }
        /* the other way: the phone's own print window, where "Save as PDF" can be chosen */
        @JavascriptInterface public void printDialog(final String name, final int wMils, final int hMils) {
            ui.post(new Runnable() { @Override public void run() {
                try {
                    PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                    pm.print(safeFile(name), web.createPrintDocumentAdapter(safeFile(name)), attrs(wMils, hMils));
                } catch (Throwable t) {
                    Toast.makeText(MainActivity.this, "Print is not available on this phone", Toast.LENGTH_LONG).show();
                }
            }});
        }
    }
}
