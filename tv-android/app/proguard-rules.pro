# The page calls these methods through the WebView JavaScript bridge; keep them under R8.
-keepclassmembers class org.sangatsaathi.tv.MainActivity$Bridge {
    @android.webkit.JavascriptInterface <methods>;
}
