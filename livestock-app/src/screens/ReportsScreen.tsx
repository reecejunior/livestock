import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Button } from 'react-native';
import { listenAnimals } from '../services/animals';
import { listenTransactions } from '../services/transactions';
import { LineChart } from 'react-native-chart-kit';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';

export default function ReportsScreen() {
  const [animals, setAnimals] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const { userRole } = useAuth();
  useEffect(() => {
    const unsub = listenAnimals(setAnimals);
    const unsub2 = listenTransactions(setTransactions);
    return () => { unsub(); unsub2(); };
  }, []);

  const totalCount = animals.reduce((sum, a) => sum + (a.count || 0), 0);
  const totals = useMemo(() => {
    let revenue = 0; let expenses = 0;
    transactions.forEach((t: any) => {
      if (t.type === 'sale') revenue += t.totalAmount || 0; else expenses += t.totalAmount || 0;
    });
    return { revenue, expenses };
  }, [transactions]);

  const exportCSV = async () => {
    const header = 'type,species,quantity,pricePerAnimal,totalAmount,timestamp\n';
    const rows = transactions.map((t: any) => [t.type, t.species, t.quantity, t.pricePerAnimal, t.totalAmount, t.timestamp?.toDate?.().toISOString?.() ?? ''].join(','));
    const csv = header + rows.join('\n');
    const fileUri = FileSystem.cacheDirectory + `transactions-${Date.now()}.csv`;
    await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, { mimeType: 'text/csv' });
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reports ({userRole})</Text>
      <Text>Total animals: {totalCount}</Text>
      <Text>Revenue: ${totals.revenue.toFixed(2)}  Expenses: ${totals.expenses.toFixed(2)}</Text>
      {animals.length > 0 && (
        <LineChart
          data={{
            labels: animals.map((a: any) => a.species),
            datasets: [{ data: animals.map((a: any) => a.count) }],
          }}
          width={360}
          height={180}
          chartConfig={{
            backgroundGradientFrom: '#fff',
            backgroundGradientTo: '#fff',
            color: () => '#007bff',
            labelColor: () => '#333',
          }}
          bezier
          style={{ marginVertical: 8 }}
        />
      )}
      <Button title="Export CSV" onPress={exportCSV} />
      <FlatList
        data={animals}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.itemTitle}>{item.species} — {item.count}</Text>
            <Text>updated: {item.lastUpdated?.toDate?.().toLocaleString?.() ?? 'n/a'}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  item: { paddingVertical: 8, borderBottomColor: '#eee', borderBottomWidth: 1 },
  itemTitle: { fontWeight: '600' },
});

