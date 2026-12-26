package com.componentes.app;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.io.*;
import org.json.JSONArray;

public class MainActivity extends Activity {
  private WebView web;

  @Override public void onCreate(Bundle state) {
    super.onCreate(state);
    web = new WebView(this);
    web.setBackgroundColor(0);
    web.getSettings().setJavaScriptEnabled(true);
    web.getSettings().setDomStorageEnabled(true);
    web.addJavascriptInterface(this, "Android");
    setContentView(web);
    web.loadUrl("file:///android_asset/index.html");
  }

  /** Cada archivo de assets/docs es un documento de la biblioteca. */
  @JavascriptInterface public String docs() {
    JSONArray all = new JSONArray();
    try {
      for (String name : getAssets().list("docs")) {
        try (InputStream in = getAssets().open("docs/" + name)) {
          ByteArrayOutputStream out = new ByteArrayOutputStream();
          byte[] buf = new byte[8192];
          for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
          all.put(out.toString("UTF-8"));
        }
      }
    } catch (IOException e) { android.util.Log.e("Componentes", "docs", e); }
    return all.toString();
  }

  @Override public void onBackPressed() {
    if (web.canGoBack()) web.goBack(); else super.onBackPressed();
  }
}
