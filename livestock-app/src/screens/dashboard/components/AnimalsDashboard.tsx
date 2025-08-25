import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet } from 'react-native';
import { addAnimal, deleteAnimal, listenAnimals, updateAnimal } from '../../../services/animals';
import * as Notifications from 'expo-notifications';

type Props = {
  allowAdd?: boolean;
  allowUpdate?: boolean;
  allowDelete?: boolean;
};

export default function AnimalsDashboard({ allowAdd, allowUpdate, allowDelete }: Props) {
  const [animals, setAnimals] = useState<any[]>([]);
  const [species, setSpecies] = useState('');
  const [count, setCount] = useState('0');
  const [breed, setBreed] = useState('');
  const [age, setAge] = useState('0');
  const [healthStatus, setHealthStatus] = useState('healthy');
  const [weight, setWeight] = useState('0');

  useEffect(() => {
    const unsub = listenAnimals(setAnimals);
    return () => unsub();
  }, []);

  const canAdd = !!allowAdd;
  const canUpdate = !!allowUpdate;
  const canDelete = !!allowDelete;

  return (
    <View style={{ gap: 12 }}>
      {canAdd && (
        <View style={styles.row}>
          <TextInput placeholder="species" value={species} onChangeText={setSpecies} style={styles.input} />
          <TextInput placeholder="count" value={count} onChangeText={setCount} keyboardType="numeric" style={styles.input} />
          <TextInput placeholder="breed" value={breed} onChangeText={setBreed} style={styles.input} />
          <TextInput placeholder="age (months)" value={age} onChangeText={setAge} keyboardType="numeric" style={styles.input} />
          <TextInput placeholder="healthStatus" value={healthStatus} onChangeText={setHealthStatus} style={styles.input} />
          <TextInput placeholder="weight (kg)" value={weight} onChangeText={setWeight} keyboardType="numeric" style={styles.input} />
          <Button title="Add" onPress={async () => {
            await addAnimal({
              species: species.trim(),
              count: Number(count),
              breed: breed.trim(),
              age: Number(age),
              healthStatus: healthStatus.trim(),
              weight: Number(weight),
            });
            setSpecies(''); setCount('0'); setBreed(''); setAge('0'); setHealthStatus('healthy'); setWeight('0');
          }} />
        </View>
      )}

      <FlatList
        data={animals}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.itemTitle}>{item.species} — {item.count}</Text>
            <Text>breed: {item.breed} | age: {item.age}m | health: {item.healthStatus} | weight: {item.weight}kg</Text>
            {canUpdate && (
              <View style={styles.row}>
                <Button title="+1" onPress={() => updateAnimal(item.id, { count: item.count + 1 })} />
                <Button title="-1" onPress={() => updateAnimal(item.id, { count: Math.max(0, item.count - 1) })} />
              </View>
            )}
            {item.count < 10 && (
              <Text style={{ color: '#b00' }}>Low stock alert</Text>
            )}
            {canDelete && (
              <Button title="Delete" color="#cc0000" onPress={() => deleteAnimal(item.id)} />
            )}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 8 },
  item: { paddingVertical: 8, borderBottomColor: '#eee', borderBottomWidth: 1 },
  itemTitle: { fontWeight: '600' },
});

