package com.duaadhkaar.reminders;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Keeps the widget accurate after boot, time/date changes and app updates. */
public class DuaWidgetBootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        DuaWidgetProvider.refreshAll(context);
    }
}
