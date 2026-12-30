package app.tradeguru;
import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.provider.MediaStore;
import android.webkit.*;
import java.io.OutputStream;

public class MainActivity extends Activity {
  private WebView web;
  private ValueCallback<Uri[]> files;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this);
    setContentView(web);
    web.getSettings().setJavaScriptEnabled(true);
    web.getSettings().setDomStorageEnabled(true);
    web.setWebViewClient(new WebViewClient());
    web.addJavascriptInterface(this, "Android");
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (files != null) files.onReceiveValue(null);
        files = cb;
        String[] a = p.getAcceptTypes();
        Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE);
        i.setType(a.length > 0 && a[0].startsWith("image") ? "image/*" : "*/*");
        i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
        startActivityForResult(i, 1);
        return true;
      }
    });
    web.loadUrl("https://mehreenhusn-cmyk.github.io/trade-guru/");
  }

  @Override protected void onActivityResult(int req, int res, Intent d) {
    if (files == null) return;
    Uri[] out = null;
    if (res == RESULT_OK && d != null) {
      ClipData c = d.getClipData();
      if (c != null) {
        out = new Uri[c.getItemCount()];
        for (int i = 0; i < out.length; i++) out[i] = c.getItemAt(i).getUri();
      } else if (d.getData() != null) out = new Uri[] { d.getData() };
    }
    files.onReceiveValue(out);
    files = null;
  }

  @JavascriptInterface public boolean save(String json) {
    try {
      ContentValues v = new ContentValues();
      v.put(MediaStore.MediaColumns.DISPLAY_NAME, "tradeguru-backup-" + System.currentTimeMillis() + ".json");
      v.put(MediaStore.MediaColumns.MIME_TYPE, "application/json");
      Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
      try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(json.getBytes("UTF-8")); }
      return true;
    } catch (Exception e) { return false; }
  }
}
