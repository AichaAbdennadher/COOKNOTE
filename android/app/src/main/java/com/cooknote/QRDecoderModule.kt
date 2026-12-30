package com.cooknote

import android.net.Uri
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.google.mlkit.vision.barcode.BarcodeScannerOptions
import com.google.mlkit.vision.barcode.BarcodeScanning
import com.google.mlkit.vision.barcode.common.Barcode
import com.google.mlkit.vision.common.InputImage
import java.io.File

class QRDecoderModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  private val scanner by lazy {
    val options = BarcodeScannerOptions.Builder()
      .setBarcodeFormats(Barcode.FORMAT_QR_CODE)
      .build()
    BarcodeScanning.getClient(options)
  }

  override fun getName(): String = "QRDecoder"

  @ReactMethod
  fun decodeFromFile(filePath: String, promise: Promise) {
    try {
      val cleanPath = filePath.removePrefix("file://")
      val file = File(cleanPath)
      if (!file.exists()) {
        promise.resolve(null)
        return
      }
      val image = InputImage.fromFilePath(reactApplicationContext, Uri.fromFile(file))
      scanner.process(image)
        .addOnSuccessListener { barcodes ->
          val qrValue = barcodes.firstOrNull { !it.rawValue.isNullOrEmpty() }?.rawValue
          file.delete()
          promise.resolve(qrValue)
        }
        .addOnFailureListener { e ->
          file.delete()
          promise.reject("QR_DECODE_ERROR", e.message, e)
        }
    } catch (e: Exception) {
      promise.reject("QR_DECODE_ERROR", e.message, e)
    }
  }
}
