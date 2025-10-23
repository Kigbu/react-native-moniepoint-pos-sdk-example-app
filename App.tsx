import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import MoniepointPosSdk, { ReceiptItemType } from 'react-native-moniepoint-pos-sdk';

function App(): React.JSX.Element {
  const [terminalInfo, setTerminalInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleGetTerminalInfo = async () => {
    try {
      setLoading(true);
      const info = await MoniepointPosSdk.getTerminalData();
      setTerminalInfo(info);
      Alert.alert('Success', `Terminal ID: ${info.terminalId}`);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMakePayment = async () => {
    try {
      setLoading(true);
      // Process ₦100 payment
      const result = await MoniepointPosSdk.makeCardPayment('100');

      Alert.alert('Payment Result', result);

      // Print receipt after successful payment
      await handlePrintReceipt();
    } catch (error: any) {
      Alert.alert('Payment Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrintReceipt = async () => {
    try {
      setLoading(true);

      // Generate a simple base64 logo (small square)
      // This is a tiny 1x1 transparent PNG - replace with your actual logo
      const simpleLogo = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

      const receipt = [
        // ✅ NEW: IMAGE type - Company logo
        { type: ReceiptItemType.IMAGE, value: simpleLogo },
        { type: ReceiptItemType.SPACING },
        // ✅ NEW: LABEL type - Center-aligned text
        { type: ReceiptItemType.LABEL, value: 'TEST STORE LIMITED' },
        { type: ReceiptItemType.LABEL, value: '123 Main Street, Lagos' },
        { type: ReceiptItemType.LABEL, value: 'Tel: +234-XXX-XXXX' },
        { type: ReceiptItemType.SPACING },
        { type: ReceiptItemType.SEPARATOR },
        // TITLE type - Bold header
        { type: ReceiptItemType.TITLE, value: 'PAYMENT RECEIPT' },
        { type: ReceiptItemType.SEPARATOR },
        { type: ReceiptItemType.SPACING },
        // KEY_VALUE type - Payment details
        { type: ReceiptItemType.KEY_VALUE, key: 'Amount:', value: '₦10.00' },
        { type: ReceiptItemType.KEY_VALUE, key: 'Status:', value: 'PAID' },
        { type: ReceiptItemType.KEY_VALUE, key: 'Date:', value: new Date().toLocaleDateString() },
        { type: ReceiptItemType.KEY_VALUE, key: 'Time:', value: new Date().toLocaleTimeString() },
        { type: ReceiptItemType.KEY_VALUE, key: 'Receipt No:', value: 'RCT-' + Date.now() },
        { type: ReceiptItemType.SPACING },
        { type: ReceiptItemType.SEPARATOR },
        { type: ReceiptItemType.SPACING },
        // QR code with receipt URL
        { type: ReceiptItemType.QR, value: 'https://example.com/receipt/123' },
        { type: ReceiptItemType.SPACING },
        // ✅ NEW: LABEL for footer text
        { type: ReceiptItemType.LABEL, value: 'Thank you for your business!' },
        { type: ReceiptItemType.LABEL, value: 'Powered by Moniepoint SDK' },
      ];

      await MoniepointPosSdk.printReceipt(receipt);
      Alert.alert('Success', 'Receipt printed with logo and centered text!');
    } catch (error: any) {
      Alert.alert('Print Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Moniepoint POS SDK Test</Text>

        {terminalInfo && (
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>Terminal ID: {terminalInfo.terminalId}</Text>
            <Text style={styles.infoText}>Serial No: {terminalInfo.serialNo}</Text>
            <Text style={styles.infoText}>Model: {terminalInfo.model}</Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleGetTerminalInfo}
          disabled={loading}>
          <Text style={styles.buttonText}>Get Terminal Info</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleMakePayment}
          disabled={loading}>
          <Text style={styles.buttonText}>Make Payment (₦100)</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.buttonSecondary, loading && styles.buttonDisabled]}
          onPress={handlePrintReceipt}
          disabled={loading}>
          <Text style={styles.buttonText}>Print Receipt (with Logo & Labels)</Text>
        </TouchableOpacity>

        {loading && <Text style={styles.loadingText}>Processing...</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  infoBox: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    alignItems: 'center',
  },
  buttonSecondary: {
    backgroundColor: '#34C759',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 14,
    color: '#666',
  },
});

export default App;
