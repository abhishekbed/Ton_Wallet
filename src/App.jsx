import { useState, useEffect } from 'react';
import { TonClient, WalletContractV4, internal } from "@ton/ton";
import { mnemonicNew, mnemonicToPrivateKey } from "@ton/crypto";
import { Buffer } from 'buffer';

const TonWallet = () => {

  window.Buffer = window.Buffer || Buffer;

  const [mnemonics, setMnemonics] = useState(null);
  const [keyPair, setKeyPair] = useState(null);
  const [walletAddress, setWalletAddress] = useState(null);
  const [balance, setBalance] = useState(null);
  const [transferStatus, setTransferStatus] = useState(null);

  useEffect(() => {
    const setupWallet = async () => {
      // Create client
      const client = new TonClient({
        endpoint: 'https://toncenter.com/api/v2/jsonRPC',
      });

      // Generate new key
      let mnemonics = await mnemonicNew();
      let keyPair = await mnemonicToPrivateKey(mnemonics);

      setMnemonics(mnemonics);
      setKeyPair(keyPair);

      // Create wallet contract
      let workchain = 0;
      let wallet = WalletContractV4.create({ workchain, publicKey: keyPair.publicKey });
      let contract = client.open(wallet);

      // Save wallet address
      setWalletAddress(wallet.address.toString(true, true, 0));

      // Fetch balance
      let balance = await contract.getBalance();
      setBalance(balance);
    };

    setupWallet();
  }, []);

  const handleTransfer = async () => {
    if (!keyPair || !walletAddress) return;

    // Create client again (if needed)
    const client = new TonClient({
      endpoint: 'https://toncenter.com/api/v2/jsonRPC',
    });

    let workchain = 0;
    let wallet = WalletContractV4.create({ workchain, publicKey: keyPair.publicKey });
    let contract = client.open(wallet);

    // Get seqno for the transaction
    let seqno = await contract.getSeqno();

    // Create and send transfer
    try {
      await contract.createTransfer({
        seqno,
        secretKey: keyPair.secretKey,
        messages: [internal({
          value: '1.5',
          to: 'EQCD39VS5jcptHL8vMjEXrzGaRcCVYto7HUn4bpAOg8xqB2N',
          body: 'Hello world',
        })]
      });
      setTransferStatus('Transfer successful');
    } catch (error) {
      setTransferStatus(`Transfer failed: ${error.message}`);
    }
  };

  return (
    <div>
      <h1>TON Wallet</h1>
      {mnemonics && (
        <div>
          <p><strong>Mnemonic Phrase:</strong> {mnemonics.join(' ')}</p>
          <p><strong>Public Key:</strong> {keyPair.publicKey.toString('hex')}</p>
          <p><strong>Secret Key:</strong> {keyPair.secretKey.toString('hex')}</p>
          <p><strong>Wallet Address:</strong> {walletAddress}</p>
        </div>
      )}
      <p><strong>Balance:</strong> {balance !== null ? `${balance} TON` : 'Loading...'}</p>
      <button onClick={handleTransfer}>Send 1.5 TON to EQCD39VS5jcptHL8vMjEXrzGaRcCVYto7HUn4bpAOg8xqB2N</button>
      {transferStatus && <p>{transferStatus}</p>}
    </div>
  );
};

export default TonWallet;
