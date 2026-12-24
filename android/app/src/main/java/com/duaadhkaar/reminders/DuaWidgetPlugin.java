package com.duaadhkaar.reminders;

import android.content.Intent;
import android.content.SharedPreferences;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Bridge between the web app and the native home-screen widget. */
@CapacitorPlugin(name = "DuaWidget")
public class DuaWidgetPlugin extends Plugin {

    /** Push a compact on-device snapshot of the duas and preferences to the widget. */
    @PluginMethod
    public void update(PluginCall call) {
        try {
            String json = call.getData().toString();
            DuaWidgetProvider.savePayload(getContext(), json);
            DuaWidgetProvider.refreshAll(getContext());
            call.resolve();
        } catch (Exception ex) {
            call.reject("Could not update widget", ex);
        }
    }

    /** Read (and clear) the tab/dua that was requested by tapping the widget. */
    @PluginMethod
    public void consumeLaunch(PluginCall call) {
        SharedPreferences prefs = DuaWidgetProvider.prefs(getContext());
        String tab = prefs.getString("launch_tab", null);
        int duaId = prefs.getInt("launch_id", 0);
        if (tab != null) {
            prefs.edit().remove("launch_tab").remove("launch_id").apply();
        }
        JSObject result = new JSObject();
        result.put("tab", tab == null ? "" : tab);
        result.put("duaId", duaId);
        call.resolve(result);
    }
}
