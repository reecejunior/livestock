import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { listenAnimals } from '../services/animals';
import { useAuth } from '../context/AuthContext';

export default function ReportsScreen() {
  const [animals, setAnimals] = useState<any[]>([]);
  const { userRole } = useAuth();
  useEffect(() => {
    const unsub = listenAnimals(setAnimals);
    return () => unsub();
  }, []);

  const totalCount = animals.reduce((sum, a) => sum + (a.count || 0), 0);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reports ({userRole})</Text>
      <Text>Total animals: {totalCount}</Text>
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

