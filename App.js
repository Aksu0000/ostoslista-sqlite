import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, Button, TextInput, FlatList } from "react-native";
import { useDrizzleStudio } from "expo-drizzle-studio-plugin";
import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("shoppingdb");

export default function App() {

  useDrizzleStudio(db);

  const [product, setProduct] = useState("");
  const [amount, setAmount] = useState("");
  const [ostoslista, setOstoslista] = useState([]);

  const initialize = async () => {
    try {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS shopping (
          id INTEGER PRIMARY KEY NOT NULL,
          product TEXT,
          amount TEXT
        );
      `);

      updateList();

    } catch (error) {
      console.log("Database error", error);
    }
  };

  useEffect(() => {
    initialize();
  }, []);

  const handleAdd = async () => {
    try {
      await db.runAsync(
        "INSERT INTO shopping (product, amount) VALUES (?, ?)",
        product,
        amount
      );

      setProduct("");
      setAmount("");

      updateList();

    } catch (error) {
      console.log("Insert error", error);
    }
  };

  const updateList = async () => {
    try {
      const list = await db.getAllAsync("SELECT * FROM shopping");
      setOstoslista(list);
    } catch (error) {
      console.log("Fetch error", error);
    }
  };

  const deleteItem = async (id) => {
    try {
      await db.runAsync("DELETE FROM shopping WHERE id = ?", id);
      updateList();
    } catch (error) {
      console.log("Delete error", error);
    }
  };

  return (
    <View style={styles.container}>

      <TextInput
        style={styles.input}
        placeholder="product"
        value={product}
        onChangeText={setProduct}
      />

      <TextInput
        style={styles.input}
        placeholder="amount"
        value={amount}
        onChangeText={setAmount}
      />

      <View style={styles.buttonContainer}>
        <Button title="SAVE" onPress={handleAdd} />
      </View>

      <Text style={styles.otsikko}>Ostoslista</Text>

      <FlatList
        data={ostoslista}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text>{item.product} {item.amount}</Text>
            <Text
              style={styles.delete}
              onPress={() => deleteItem(item.id)}
            >
              bought
            </Text>
          </View>
        )}
      />

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    paddingTop: 180,
    padding: 20,
  },

  input: {
    width: "80%",
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 10,
    borderRadius: 5,
    textAlign: "center",
  },

  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    marginBottom: 20,
  },

  otsikko: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 10,
    paddingBottom: 10,
  },

  row: {
    flexDirection: "row",
    gap: 20,
    marginTop: 5,
  },

  delete: {
    color: "red",
  },

});