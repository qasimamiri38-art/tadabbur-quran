package org.tadabbur.quran.nativebridge

import android.content.Context
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager

/**
 * Small Android-only vibration helper.
 *
 * Add <uses-permission android:name="android.permission.VIBRATE" /> to the
 * Android app manifest before using this helper. This is a normal permission.
 */
class TadabburHaptics(context: Context) {
    private val appContext = context.applicationContext

    private fun vibrator(): Vibrator? {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val manager = appContext.getSystemService(Context.VIBRATOR_MANAGER_SERVICE)
                as? VibratorManager
            manager?.defaultVibrator
        } else {
            @Suppress("DEPRECATION")
            appContext.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
        }
    }

    fun isSupported(): Boolean {
        val deviceVibrator = vibrator() ?: return false
        return deviceVibrator.hasVibrator()
    }

    /** Runs a short repeating reminder pattern while the OS permits it. */
    fun vibratePrayerReminder(): Boolean {
        val deviceVibrator = vibrator() ?: return false
        if (!deviceVibrator.hasVibrator()) return false

        val timings = longArrayOf(0, 350, 180, 350)
        val amplitudes = intArrayOf(0, 180, 0, 180)
        val effect = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            VibrationEffect.createWaveform(timings, amplitudes, -1)
        } else {
            @Suppress("DEPRECATION")
            null
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            deviceVibrator.vibrate(effect!!)
        } else {
            @Suppress("DEPRECATION")
            deviceVibrator.vibrate(timings, -1)
        }
        return true
    }

    fun cancel() {
        vibrator()?.cancel()
    }
}
