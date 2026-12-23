package de.alpenchallenge.spiel;

import android.app.Activity;
import android.content.Context;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.DisplayCutout;
import android.view.Surface;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;

/** Zeigt das Spiel aus assets/index.html im Vollbild. Braucht kein Internet. */
public class Spiel extends Activity implements SensorEventListener {
  private WebView web;
  private SensorManager sensoren;
  private Vibrator vibrator;
  private volatile float quer;

  /** Im Spiel als window.Handy sichtbar. Geladen wird nur die eigene Seite aus der App. */
  private class Handy {
    /** Beschleunigung entlang der Bildschirmbreite in m/s². Rechte Seite tiefer ergibt negative Werte. */
    @JavascriptInterface
    public double neigung() {
      return quer;
    }

    /** Muster in ms, durch Komma getrennt: an, aus, an ... Stärke 1 bis 255. */
    @JavascriptInterface
    @SuppressWarnings("deprecation")
    public void vibriere(String muster, int staerke) {
      if (vibrator == null || !vibrator.hasVibrator()) return;
      String[] t = muster.split(",");
      long[] zeiten = new long[t.length + 1];
      int[] kraft = new int[t.length + 1];
      for (int i = 0; i < t.length; i++) {
        zeiten[i + 1] = Math.max(1, Math.min(1000, Math.round(Double.parseDouble(t[i].trim()))));
        kraft[i + 1] = i % 2 == 0 ? Math.max(1, Math.min(255, staerke)) : 0;
      }
      if (Build.VERSION.SDK_INT >= 26) vibrator.vibrate(VibrationEffect.createWaveform(zeiten, kraft, -1));
      else vibrator.vibrate(zeiten, -1);
    }

    /** Hält die Bildschirmlage fest, solange durch Neigen gelenkt wird. */
    @JavascriptInterface
    public void sperre(final boolean an) {
      runOnUiThread(
          new Runnable() {
            @Override
            public void run() {
              setRequestedOrientation(
                  an ? ActivityInfo.SCREEN_ORIENTATION_LOCKED : ActivityInfo.SCREEN_ORIENTATION_FULL_USER);
            }
          });
    }
  }

  @Override
  @SuppressWarnings("deprecation")
  public void onSensorChanged(SensorEvent e) {
    float x = e.values[0], y = e.values[1];
    switch (getWindowManager().getDefaultDisplay().getRotation()) {
      case Surface.ROTATION_90:
        quer = -y;
        break;
      case Surface.ROTATION_180:
        quer = -x;
        break;
      case Surface.ROTATION_270:
        quer = y;
        break;
      default:
        quer = x;
    }
  }

  @Override
  public void onAccuracyChanged(Sensor s, int g) {}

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
    sensoren = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
    vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
    web.addJavascriptInterface(new Handy(), "Handy");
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
    if (sensoren != null) sensoren.unregisterListener(this);
    super.onPause();
  }

  @Override
  protected void onResume() {
    super.onResume();
    web.resumeTimers();
    if (sensoren != null) {
      Sensor s = sensoren.getDefaultSensor(Sensor.TYPE_GRAVITY);
      if (s == null) s = sensoren.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
      if (s != null) sensoren.registerListener(this, s, SensorManager.SENSOR_DELAY_GAME);
    }
    web.onResume();
  }

  @Override
  protected void onDestroy() {
    web.destroy();
    super.onDestroy();
  }
}
