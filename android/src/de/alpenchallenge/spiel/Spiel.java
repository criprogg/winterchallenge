package de.alpenchallenge.spiel;

import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.DisplayCutout;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;

/** Zeigt das Spiel aus assets/index.html im Vollbild. Braucht kein Internet. */
public class Spiel extends Activity {
  private WebView web;

  @Override
  protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) {
      WindowManager.LayoutParams p = getWindow().getAttributes();
      p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
      getWindow().setAttributes(p);
    }
    final FrameLayout rahmen = new FrameLayout(this);
    rahmen.setBackgroundColor(Color.BLACK);
    web = new WebView(this);
    web.setBackgroundColor(Color.BLACK);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.setVerticalScrollBarEnabled(false);
    web.setHorizontalScrollBarEnabled(false);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true); // Spielstand
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setTextZoom(100); // große Systemschrift würde die Anzeigen sprengen
    rahmen.addView(web, new FrameLayout.LayoutParams(-1, -1));
    setContentView(rahmen);
    // Anzeigen nicht unter die Kameraaussparung legen
    if (Build.VERSION.SDK_INT >= 28)
      rahmen.setOnApplyWindowInsetsListener(
          new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets i) {
              DisplayCutout c = i.getDisplayCutout();
              if (c == null) v.setPadding(0, 0, 0, 0);
              else v.setPadding(c.getSafeInsetLeft(), c.getSafeInsetTop(), c.getSafeInsetRight(), c.getSafeInsetBottom());
              return i;
            }
          });
    web.loadUrl("file:///android_asset/index.html");
    vollbild();
  }

  @SuppressWarnings("deprecation")
  private void vollbild() {
    if (Build.VERSION.SDK_INT >= 30) {
      WindowInsetsController c = getWindow().getInsetsController();
      if (c == null) return;
      c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
      c.hide(WindowInsets.Type.systemBars());
    } else
      getWindow()
          .getDecorView()
          .setSystemUiVisibility(
              View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                  | View.SYSTEM_UI_FLAG_FULLSCREEN
                  | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                  | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                  | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                  | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  @Override
  public void onWindowFocusChanged(boolean an) {
    super.onWindowFocusChanged(an);
    if (an) vollbild();
  }

  /** Das Spiel entscheidet, was Zurück bedeutet. Erst im Hauptmenü geht die App in den Hintergrund. */
  @Override
  @SuppressWarnings("deprecation")
  public void onBackPressed() {
    web.evaluateJavascript(
        "!!(window.__zurueck && window.__zurueck())",
        new ValueCallback<String>() {
          @Override
          public void onReceiveValue(String r) {
            if (!"true".equals(r)) moveTaskToBack(true);
          }
        });
  }

  @Override
  protected void onPause() {
    web.onPause(); // meldet dem Spiel visibilitychange, das Rennen pausiert
    web.pauseTimers();
    super.onPause();
  }

  @Override
  protected void onResume() {
    super.onResume();
    web.resumeTimers();
    web.onResume();
  }

  @Override
  protected void onDestroy() {
    web.destroy();
    super.onDestroy();
  }
}
