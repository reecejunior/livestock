import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet } from 'react-native';
import { LivestockTransaction, TransactionType, listenTransactions, recordTransaction } from '../services/transactions';
import * as Notifications from 'expo-notifications';

export default function TransactionsScreen() {
  const [transactions, setTransactions] = useState<LivestockTransaction[]>([]);
  const [type, setType] = useState<TransactionType>('purchase');
  const [species, setSpecies] = useState('chicken');
  const [quantity, setQuantity] = useState('0');
  const [price, setPrice] = useState('0');
  const [party, setParty] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsub = listenTransactions(setTransactions);
    return () => unsub();
  }, []);

  const submit = async () => {
    setLoading(true);
    try {
      await recordTransaction({
        type,
        species: species.trim(),
        quantity: Number(quantity),
        pricePerAnimal: Number(price),
        buyerOrSeller: party.trim(),
      });
      const total = Number(quantity) * Number(price);
      if (total >= 1000) {
        await Notifications.scheduleNotificationAsync({
          content: { title: 'Large transaction', body: `${type} ${quantity} ${species} for $${total}` },
          trigger: null,
        });
      }
      setQuantity('0');
      setPrice('0');
      setParty('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Transactions</Text>
      <View style={styles.form}>
        <View style={styles.row}>
          {(['purchase','sale'] as TransactionType[]).map((t) => (
            <Text key={t} style={[styles.chip, type===t && styles.chipOn]} onPress={() => setType(t)}>{t}</Text>
          ))}
        </View>
        <TextInput placeholder="species" value={species} onChangeText={setSpecies} style={styles.input} />
        <TextInput placeholder="quantity" value={quantity} onChangeText={setQuantity} keyboardType="numeric" style={styles.input} />
        <TextInput placeholder="price per animal" value={price} onChangeText={setPrice} keyboardType="numeric" style={styles.input} />
        <TextInput placeholder="buyer/seller" value={party} onChangeText={setParty} style={styles.input} />
        <Button title={loading ? 'Saving...' : 'Record'} onPress={submit} disabled={loading} />
      </View>
      <FlatList
        data={transactions}
        keyExtractor={(i) => i.id!}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.itemTitle}>{item.type} {item.quantity} {item.species}</Text>
            <Text>{item.buyerOrSeller} • ${item.pricePerAnimal} ea • total ${item.totalAmount}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  form: { gap: 8, marginBottom: 16 },
  row: { flexDirection: 'row', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#aaa', borderRadius: 16, paddingVertical: 6, paddingHorizontal: 12, textTransform: 'capitalize' },
  chipOn: { backgroundColor: '#007bff22', borderColor: '#007bff' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 8 },
  item: { paddingVertical: 8, borderBottomColor: '#eee', borderBottomWidth: 1 },
  itemTitle: { fontWeight: '600' },
});

