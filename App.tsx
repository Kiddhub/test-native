/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useState } from 'react';
import {
  Button,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { mnemonicNew, mnemonicToPrivateKey } from '@ton/crypto';
import { internal, SendMode, TonClient, WalletContractV5R1 } from '@ton/ton';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [mnemonic, setMnemonic] = useState<string>('');
  const [walletAddress, setWalletAddress] = useState<string>('');
  const [publicKey, setPublicKey] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const backgroundStyle = {
    backgroundColor: isDarkMode ? '#000000' : '#FFFFFF',
  };

  const textStyle = {
    color: isDarkMode ? '#FFFFFF' : '#000000',
  };

  // Generate new mnemonic
  const generateMnemonic = async () => {
    try {
      setLoading(true);
      const newMnemonic = await mnemonicNew(24);
      const mnemonicPhrase = newMnemonic.join(' ');
      setMnemonic(mnemonicPhrase);
      setWalletAddress('');
      setPublicKey('');
    } catch (error) {
      console.error('Error generating mnemonic:', error);
    } finally {
      setLoading(false);
    }
  };

  // Create wallet from mnemonic
  const createWallet = async () => {
    try {
      // if (!mnemonic) {
      //   alert('Please generate or enter a mnemonic phrase first');
      //   return;
      // }

      setLoading(true);
      const mnemonics = ''.split(' ');
      const keyPair = await mnemonicToPrivateKey(mnemonics);

      // Create Wallet v5R1
      const wallet = WalletContractV5R1.create({
        workchain: 0,
        publicKey: keyPair.publicKey,
      });

      const client = new TonClient({
        endpoint: 'https://toncenter.com/api/v2/jsonRPC',
        apiKey:
          'd47fa32b251fc0568378592230ec3f86058a70da4fc1d8e356ef6e03a0b09dfe', // Optional, improves limits and access
      });
      const contract = client.open(wallet);
      const seqno: number = await contract.getSeqno();
      const transferResult = await contract.sendTransfer({
        secretKey: keyPair.secretKey, // Sign transaction with the private key
        seqno, // Use the latest seqno
        sendMode: SendMode.PAY_GAS_SEPARATELY + SendMode.IGNORE_ERRORS, // Specify sending mode
        messages: [
          internal({
            to: 'EQDTVR5u60Hgi2UWp9UacaSfGMTZxsqCHnnyClqwzkfqbC22', // Use the parameter instead of hardcoded address
            value: '0.002', // Amount in nanotons
            body: undefined, // Optional message body
            bounce: false,
          }),
        ],
      });
      console.log('transferResult', transferResult);
      console.log('wallet', wallet);
      setWalletAddress(wallet.address.toString());
      setPublicKey(keyPair.publicKey.toString('hex'));
    } catch (error) {
      console.error('Error creating wallet:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, backgroundStyle]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <ScrollView contentContainerStyle={styles.scrollView}>
        <View style={styles.content}>
          <Text style={[styles.title, textStyle]}>TON Wallet Generator</Text>

          <View style={styles.buttonContainer}>
            <Button
              title="Generate New Mnemonic"
              onPress={generateMnemonic}
              disabled={loading}
            />
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, textStyle]}>Mnemonic Phrase:</Text>
            <TextInput
              style={[
                styles.input,
                textStyle,
                { borderColor: isDarkMode ? '#FFFFFF' : '#000000' },
              ]}
              multiline
              numberOfLines={4}
              value={mnemonic}
              onChangeText={setMnemonic}
              placeholder="Enter or generate mnemonic phrase"
              placeholderTextColor={isDarkMode ? '#888888' : '#AAAAAA'}
              editable={!loading}
            />
          </View>

          <View style={styles.buttonContainer}>
            <Button
              title="Create Wallet"
              onPress={createWallet}
              // disabled={loading || !mnemonic}
            />
          </View>

          {walletAddress && (
            <>
              <View style={styles.section}>
                <Text style={[styles.label, textStyle]}>Wallet Address:</Text>
                <Text style={[styles.output, textStyle]} selectable>
                  {walletAddress}
                </Text>
              </View>

              <View style={styles.section}>
                <Text style={[styles.label, textStyle]}>Public Key:</Text>
                <Text style={[styles.output, textStyle]} selectable>
                  {publicKey}
                </Text>
              </View>
            </>
          )}

          {loading && (
            <Text style={[styles.loading, textStyle]}>Processing...</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    marginVertical: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  output: {
    fontSize: 12,
    padding: 10,
    backgroundColor: '#F0F0F0',
    borderRadius: 5,
    fontFamily: 'monospace',
  },
  buttonContainer: {
    marginVertical: 10,
  },
  loading: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
});

export default App;
