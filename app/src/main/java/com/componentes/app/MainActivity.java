package com.componentes.app;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.webkit.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import org.json.JSONArray;

public class MainActivity extends Activity {
  private WebView web;
  private ValueCallback<Uri[]> picker;
  private String backup;

  @Override public void onCreate(Bundle state) {
    super.onCreate(state);
    web = new WebView(this);
    web.setBackgroundColor(0);
    web.getSettings().setJavaScriptEnabled(true);
    web.getSettings().setDomStorageEnabled(true);
    web.addJavascriptInterface(this, "Android");
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (picker != null) picker.onReceiveValue(null);
        picker = cb;
        String[] types = p.getAcceptTypes();
        Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE)
          .setType(types.length > 0 && types[0].startsWith("image") ? "image/*" : "*/*")
          .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
        startActivityForResult(i, 1);
        return true;
      }
    });
    setContentView(web);
    web.loadUrl("file:///android_asset/index.html");
  }

  @Override protected void onActivityResult(int request, int result, Intent data) {
    boolean ok = result == RESULT_OK && data != null;
    if (request == 1 && picker != null) {
      Uri[] uris = null;
      if (ok && data.getClipData() != null) {
        ClipData clip = data.getClipData();
        uris = new Uri[clip.getItemCount()];
        for (int i = 0; i < uris.length; i++) uris[i] = clip.getItemAt(i).getUri();
      } else if (ok && data.getData() != null) uris = new Uri[] { data.getData() };
      picker.onReceiveValue(uris);
      picker = null;
    } else if (request == 2 && ok && backup != null) {
      try (OutputStream out = getContentResolver().openOutputStream(data.getData())) {
        out.write(backup.getBytes(StandardCharsets.UTF_8));
      } catch (IOException e) { Log.e("Componentes", "export", e); }
    }
  }

  private static String text(InputStream in) throws IOException {
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    byte[] buf = new byte[8192];
    for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
    return out.toString("UTF-8");
  }

  @JavascriptInterface public String docs() {
    JSONArray all = new JSONArray();
    try {
      for (String name : getAssets().list("docs"))
        try (InputStream in = getAssets().open("docs/" + name)) { all.put(text(in)); }
    } catch (IOException e) { Log.e("Componentes", "docs", e); }
    return all.toString();
  }

  // Datos del usuario: inventarios añadidos, categorías, portadas y marcas
  @JavascriptInterface public String read() {
    try (InputStream in = openFileInput("datos.json")) { return text(in); }
    catch (IOException e) { return ""; }
  }

  @JavascriptInterface public synchronized void write(String json) {
    File tmp = new File(getFilesDir(), "datos.tmp");
    try (OutputStream out = new FileOutputStream(tmp)) { out.write(json.getBytes(StandardCharsets.UTF_8)); }
    catch (IOException e) { Log.e("Componentes", "write", e); return; }
    tmp.renameTo(new File(getFilesDir(), "datos.json"));
  }

  @JavascriptInterface public void export(String json) {
    backup = json;
    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
      .setType("application/json").putExtra(Intent.EXTRA_TITLE, "componentes-respaldo.json"), 2);
  }

  @Override public void onBackPressed() {
    if (web.canGoBack()) web.goBack(); else super.onBackPressed();
  }
}
