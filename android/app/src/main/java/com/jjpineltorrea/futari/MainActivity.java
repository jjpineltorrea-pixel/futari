package com.jjpineltorrea.futari;

import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import android.view.View;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Con un WebView antiguo se ven franjas arriba y abajo: que sean índigo, no blancas.
        int indigo = Color.parseColor("#14284B");
        getWindow().setBackgroundDrawable(new ColorDrawable(indigo));
        ((View) getBridge().getWebView().getParent()).setBackgroundColor(indigo);
    }
}
