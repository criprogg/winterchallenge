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
import android.view.Display;
import android.view.DisplayCutout;
import android.view.Surface;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

/** Zeigt das Spiel aus assets/index.html im Vollbild. Braucht kein Internet. */
public class Spiel extends Activity implements SensorEventListener {
  private static final String SEITE = "file:///android_asset/index.html";
  private WebView web;
  private SensorManager sensoren;
  private Vibrator vibrator;
  private volatile float quer;
  /** Platz neben der Kamera links und rechts, in Punkten der Seite. */
  private volatile String rand = "0,0";
  private volatile float bildrate = 60;
  /** Neigung wird nur gemessen, solange das Spiel sie braucht. Spart Akku. */
  private boolean misst, sichtbar;

  /** Im Spiel als window.Handy sichtbar. Geladen wird nur die eigene Seite aus der App. */
  private class Handy {
    /** Beschleunigung entlang der Bildschirmbreite in m/s². Rechte Seite tiefer ergibt negative Werte. */
    @JavascriptInterface
    public double neigung() {
      return quer;
    }

    /** "links,rechts": So weit müssen Anzeigen wegen der Kamera vom Rand wegbleiben. */
    @JavascriptInterface
    public String rand() {
      return rand;
    }

    /** Bilder je Sekunde, die das Display schafft. */
    @JavascriptInterface
    public double bildrate() {
      return bildrate;
    }

    /** Muster in ms, durch Komma getrennt: an, aus, an ... Stärke 1 bis 255. */
    @JavascriptInterface
    @SuppressWarnings("deprecation")
    public void vibriere(String muster, int staerke) {
      if (vibrator == null || !vibrator.hasVibrator()) return;
      if (muster == null || muster.length() > 200) return;
      String[] t = muster.split(",");
      long[] zeiten = new long[t.length + 1];
      int[] kraft = new int[t.length + 1];
      try {
        for (int i = 0; i < t.length; i++) {
          zeiten[i + 1] = Math.max(1, Math.min(1000, Math.round(Double.parseDouble(t[i].trim()))));
          kraft[i + 1] = i % 2 == 0 ? Math.max(1, Math.min(255, staerke)) : 0;
        }
      } catch (NumberFormatException e) {
        return;
      }
      if (Build.VERSION.SDK_INT >= 26) vibrator.vibrate(VibrationEffect.createWaveform(zeiten, kraft, -1));
      else vibrator.vibrate(zeiten, -1);
    }

    /** Lenken durch Neigen an oder aus: Bildschirmlage festhalten und Sensor lesen. */
    @JavascriptInterface
    public void sperre(final boolean an) {
      runOnUiThread(
          new Runnable() {
            @Override
            public void run() {
              setRequestedOrientation(
                  an ? ActivityInfo.SCREEN_ORIENTATION_LOCKED : ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
              misst = an;
              sensor();
            }
          });
    }
  }

  /** Schaltet den Lagesensor passend zu misst und sichtbar. */
  private void sensor() {
    if (sensoren == null) return;
    sensoren.unregisterListener(this);
    if (!misst || !sichtbar) return;
    Sensor s = sensoren.getDefaultSensor(Sensor.TYPE_GRAVITY);
    if (s == null) s = sensoren.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
    if (s != null) sensoren.registerListener(this, s, SensorManager.SENSOR_DELAY_GAME);
  }

  /** Lässt nur die eigene Seite zu und startet neu, falls Android den Anzeigeprozess beendet hat. */
  private class Waechter extends WebViewClient {
    @Override
    public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
      return !SEITE.equals(r.getUrl().toString());
    }

    @Override
    public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
      if (v == web) {
        weg();
        recreate();
      }
      return true;
    }
  }

  private void weg() {
    if (web == null) return;
    ViewGroup p = (ViewGroup) web.getParent();
    if (p != null) p.removeView(web);
    web.destroy();
    web = null;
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
  @SuppressWarnings("deprecation")
  protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) {
      WindowManager.LayoutParams p = getWindow().getAttributes();
      p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
      getWindow().setAttributes(p);
    }
    schnellstesBild();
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
    // Kein Zugriff auf Dateien, Inhalte anderer Apps, Netz oder Standort. Die Seite in der App lädt trotzdem
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setAllowFileAccessFromFileURLs(false);
    s.setAllowUniversalAccessFromFileURLs(false);
    s.setBlockNetworkLoads(true);
    s.setGeolocationEnabled(false);
    s.setJavaScriptCanOpenWindowsAutomatically(false);
    web.setWebViewClient(new Waechter());
    s.setTextZoom(100); // große Systemschrift würde die Anzeigen sprengen
    rahmen.addView(web, new FrameLayout.LayoutParams(-1, -1));
    setContentView(rahmen);
    // Das Bild füllt das ganze Display. Das Spiel rückt nur Anzeigen und Tasten von der Kamera weg
    if (Build.VERSION.SDK_INT >= 28)
      rahmen.setOnApplyWindowInsetsListener(
          new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets i) {
              DisplayCutout c = i.getDisplayCutout();
              float d = getResources().getDisplayMetrics().density;
              rand = c == null ? "0,0" : Math.round(c.getSafeInsetLeft() / d) + "," + Math.round(c.getSafeInsetRight() / d);
              if (web != null) web.evaluateJavascript("window.__rand && __rand('" + rand + "')", null);
              return i;
            }
          });
    sensoren = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
    vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
    web.addJavascriptInterface(new Handy(), "Handy");
    web.loadUrl(SEITE);
    vollbild();
  }

  /** Wählt bei gleicher Auflösung die höchste Bildrate, beim Galaxy S23 sind das 120 Bilder je Sekunde. */
  @SuppressWarnings("deprecation")
  private void schnellstesBild() {
    Display d = getWindowManager().getDefaultDisplay();
    Display.Mode jetzt = d.getMode(), best = jetzt;
    for (Display.Mode m : d.getSupportedModes())
      if (m.getPhysicalWidth() == jetzt.getPhysicalWidth()
          && m.getPhysicalHeight() == jetzt.getPhysicalHeight()
          && m.getRefreshRate() > best.getRefreshRate()
          && m.getRefreshRate() < 125) best = m;
    bildrate = best.getRefreshRate();
    WindowManager.LayoutParams p = getWindow().getAttributes();
    p.preferredDisplayModeId = best.getModeId();
    getWindow().setAttributes(p);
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
    if (web == null) return;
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
    sichtbar = false;
    sensor();
    if (vibrator != null) vibrator.cancel();
    if (web != null) {
      web.onPause(); // meldet dem Spiel visibilitychange: Rennen pausiert, Ton aus
      web.pauseTimers();
    }
    super.onPause();
  }

  @Override
  protected void onResume() {
    super.onResume();
    sichtbar = true;
    sensor();
    if (web != null) {
      web.resumeTimers();
      web.onResume();
    }
  }

  @Override
  protected void onDestroy() {
    weg();
    super.onDestroy();
  }
}
