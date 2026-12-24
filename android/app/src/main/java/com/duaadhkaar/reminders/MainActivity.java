package com.duaadhkaar.reminders;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(DuaWidgetPlugin.class);
        super.onCreate(savedInstanceState);
        saveWidgetLaunch(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        saveWidgetLaunch(intent);
    }

    private void saveWidgetLaunch(Intent intent) {
        if (intent == null) return;
        String tab = intent.getStringExtra("dua_tab");
        if (tab == null || tab.isEmpty()) return;
        SharedPreferences prefs = DuaWidgetProvider.prefs(this);
        prefs.edit()
                .putString("launch_tab", tab)
                .putInt("launch_id", intent.getIntExtra("dua_id", 0))
                .apply();
    }
}
