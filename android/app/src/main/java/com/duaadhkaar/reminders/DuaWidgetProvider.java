package com.duaadhkaar.reminders;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.util.Log;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Calendar;

/**
 * Glassmorphism home-screen widget for morning and evening adhkaar.
 *
 * Uses four fully static layouts (static glass PNG + static text colours) and only the two
 * most universally supported RemoteViews operations: setTextViewText and
 * setOnClickPendingIntent. This avoids OEM launcher failures ("error loading widget")
 * caused by runtime view property calls or complex XML drawables.
 */
public class DuaWidgetProvider extends AppWidgetProvider {
    private static final String TAG = "DuaWidget";
    static final String ACTION_NEXT = "com.duaadhkaar.reminders.WIDGET_NEXT";
    static final String EXTRA_WIDGET_ID = "widget_id";

    private static final String PREFS = "dua_widget_state";
    private static final String KEY_PAYLOAD = "payload";
    private static final String KEY_INDEX_MORNING = "idx_morning";
    private static final String KEY_INDEX_EVENING = "idx_evening";

    static SharedPreferences prefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static void savePayload(Context context, String json) {
        prefs(context).edit().putString(KEY_PAYLOAD, json).apply();
    }

    static void refreshAll(Context context) {
        try {
            AppWidgetManager manager = AppWidgetManager.getInstance(context);
            int[] ids = manager.getAppWidgetIds(new ComponentName(context, DuaWidgetProvider.class));
            if (ids == null) return;
            for (int id : ids) {
                updateWidget(context, manager, id);
            }
        } catch (Throwable t) {
            Log.e(TAG, "Could not refresh widgets", t);
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        if (appWidgetIds == null) return;
        for (int id : appWidgetIds) {
            updateWidget(context, manager, id);
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent == null ? null : intent.getAction();
        if (ACTION_NEXT.equals(action)) {
            try {
                int widgetId = intent.getIntExtra(EXTRA_WIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
                JSONObject payload = loadPayload(context);
                boolean morning = isMorningWindow(payload, currentMinutes());
                advanceIndex(context, morning, payload);
                if (widgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
                    updateWidget(context, AppWidgetManager.getInstance(context), widgetId);
                } else {
                    refreshAll(context);
                }
            } catch (Throwable t) {
                Log.e(TAG, "Could not handle next dua", t);
            }
            return;
        }
        super.onReceive(context, intent);
        if (Intent.ACTION_TIME_CHANGED.equals(action)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(action)
                || Intent.ACTION_DATE_CHANGED.equals(action)
                || Intent.ACTION_BOOT_COMPLETED.equals(action)
                || Intent.ACTION_LOCALE_CHANGED.equals(action)) {
            refreshAll(context);
        }
    }

    private static JSONObject loadPayload(Context context) {
        String json = prefs(context).getString(KEY_PAYLOAD, null);
        if (json == null || json.isEmpty()) return new JSONObject();
        try {
            return new JSONObject(json);
        } catch (Throwable t) {
            Log.w(TAG, "Ignoring malformed widget payload", t);
            return new JSONObject();
        }
    }

    private static int currentMinutes() {
        Calendar now = Calendar.getInstance();
        return now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE);
    }

    private static boolean isMorningWindow(JSONObject payload, int minutes) {
        int start = payload.optInt("morningStart", 330);
        int end = payload.optInt("eveningStart", 1080);
        if (start <= end) return minutes >= start && minutes < end;
        return minutes >= start || minutes < end;
    }

    private static JSONArray listFor(boolean morning) {
        JSONArray fallback = new JSONArray();
        JSONObject item = new JSONObject();
        try {
            item.put("id", 0);
            item.put("title", morning ? "Āyat al-Kursī" : "Amsaynā");
            item.put("arabic", "");
            item.put("translation", "");
            item.put("transliteration", "");
            item.put("source", "");
            item.put("done", false);
            fallback.put(item);
        } catch (Throwable ignored) {
        }
        return fallback;
    }

    private static JSONArray activeList(JSONObject payload, boolean morning) {
        JSONArray array = payload.optJSONArray(morning ? "morning" : "evening");
        return (array != null && array.length() > 0) ? array : listFor(morning);
    }

    private static void advanceIndex(Context context, boolean morning, JSONObject payload) {
        JSONArray list = activeList(payload, morning);
        String key = morning ? KEY_INDEX_MORNING : KEY_INDEX_EVENING;
        int next = (prefs(context).getInt(key, 0) + 1) % list.length();
        prefs(context).edit().putInt(key, next).apply();
    }

    private static int layoutFor(boolean dark, boolean morning) {
        if (dark) return morning ? R.layout.dua_widget_dark : R.layout.dua_widget_dark_evening;
        return morning ? R.layout.dua_widget : R.layout.dua_widget_evening;
    }

    private static String safe(String value, String fallback) {
        return value == null || value.isEmpty() ? fallback : value;
    }

    private static void updateWidget(Context context, AppWidgetManager manager, int widgetId) {
        try {
            JSONObject payload = loadPayload(context);
            boolean morning = isMorningWindow(payload, currentMinutes());
            boolean dark = payload.optBoolean("dark", false);
            JSONArray list = activeList(payload, morning);
            String indexKey = morning ? KEY_INDEX_MORNING : KEY_INDEX_EVENING;
            int index = prefs(context).getInt(indexKey, 0) % list.length();
            JSONObject item = list.getJSONObject(index);

            RemoteViews views = new RemoteViews(context.getPackageName(), layoutFor(dark, morning));
            views.setTextViewText(R.id.widget_label,
                    context.getString(morning ? R.string.widget_morning : R.string.widget_evening));

            int done = 0;
            for (int i = 0; i < list.length(); i++) {
                if (list.getJSONObject(i).optBoolean("done", false)) done++;
            }
            views.setTextViewText(R.id.widget_progress, done + " / " + list.length());

            String arabic = safe(item.optString("arabic", ""), context.getString(morning
                    ? R.string.widget_default_morning_arabic
                    : R.string.widget_default_evening_arabic));
            String text = item.optString("translation", "");
            if (text.isEmpty()) text = item.optString("transliteration", "");
            if (text.isEmpty()) text = context.getString(morning
                    ? R.string.widget_default_morning_text
                    : R.string.widget_default_evening_text);
            String source = item.optString("source", "");

            views.setTextViewText(R.id.widget_arabic, arabic);
            views.setTextViewText(R.id.widget_text, text);
            views.setTextViewText(R.id.widget_source, source.isEmpty()
                    ? context.getString(R.string.widget_open_hint)
                    : source + " · " + context.getString(R.string.widget_open_hint));

            Intent open = new Intent(context, MainActivity.class);
            open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            open.putExtra("dua_tab", morning ? "MORNING" : "EVENING");
            open.putExtra("dua_id", item.optInt("id", 0));
            views.setOnClickPendingIntent(R.id.widget_root, PendingIntent.getActivity(
                    context, widgetId, open,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));

            Intent next = new Intent(context, DuaWidgetProvider.class);
            next.setAction(ACTION_NEXT);
            next.putExtra(EXTRA_WIDGET_ID, widgetId);
            views.setOnClickPendingIntent(R.id.widget_next, PendingIntent.getBroadcast(
                    context, widgetId, next,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));

            manager.updateAppWidget(widgetId, views);
        } catch (Throwable t) {
            Log.e(TAG, "Could not update widget " + widgetId, t);
        }
    }
}
