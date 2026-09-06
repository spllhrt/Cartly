import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import '../models/item.dart';

class ShoppingListProvider with ChangeNotifier {
  // Use 10.0.2.2 for Android emulator pointing to localhost, or your IP.
  final String baseUrl = 'http://192.168.1.5:3000/items';
  final String userId = 'test-user-123'; // Hardcoded for US-6
  
  List<Item> _items = [];
  bool _isLoading = false;
  String? _error;
  bool _isGridView = false;

  List<Item> get items => _items;
  bool get isLoading => _isLoading;
  String? get error => _error;
  bool get isGridView => _isGridView;
  
  Map<String, String> get headers => {
    'Content-Type': 'application/json',
    'User-Id': userId,
  };

  void toggleView() {
    _isGridView = !_isGridView;
    notifyListeners();
  }

  Future<void> fetchItems() async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await http.get(Uri.parse(baseUrl), headers: headers);
      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        _items = data.map((json) => Item.fromJson(json)).toList();
      } else {
        _error = 'Failed to load items';
      }
    } catch (e) {
      _error = 'Network error: $e';
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> addItem(String name, int quantity, String category) async {
    try {
      final response = await http.post(
        Uri.parse(baseUrl),
        headers: headers,
        body: json.encode({'name': name, 'quantity': quantity, 'category': category}),
      );
      
      if (response.statusCode == 201) {
        // Optimistic UI updates could go here, but easiest is to re-fetch to get correct sort
        await fetchItems();
      } else {
        final body = json.decode(response.body);
        throw Exception(body['message'] ?? 'Failed to add item');
      }
    } catch (e) {
      rethrow;
    }
  }

  Future<void> toggleItem(String id) async {
    final index = _items.indexWhere((item) => item.id == id);
    if (index == -1) return;

    final oldItem = _items[index];
    final newItem = Item(
      id: oldItem.id,
      name: oldItem.name,
      quantity: oldItem.quantity,
      bought: !oldItem.bought,
      category: oldItem.category,
    );

    // Optimistic Update
    _items[index] = newItem;
    notifyListeners();

    try {
      final response = await http.patch(
        Uri.parse('$baseUrl/$id/toggle'),
        headers: headers,
      );
      
      if (response.statusCode == 200) {
        // Re-fetch in background to ensure proper sorting from the backend
        fetchItems();
      } else {
        throw Exception('Failed to toggle item. It might have been deleted.');
      }
    } catch (e) {
      // Revert if it fails
      final revertIndex = _items.indexWhere((item) => item.id == id);
      if (revertIndex != -1) {
        _items[revertIndex] = oldItem;
        notifyListeners();
      }
      rethrow;
    }
  }

  Future<void> deleteItem(String id) async {
    final index = _items.indexWhere((item) => item.id == id);
    if (index == -1) return;
    
    final oldItem = _items[index];
    
    // Optimistic Update
    _items.removeAt(index);
    notifyListeners();

    try {
      final response = await http.delete(
        Uri.parse('$baseUrl/$id'),
        headers: headers,
      );
      
      if (response.statusCode == 200) {
        // Re-fetch in background to ensure sync
        fetchItems();
      } else {
        throw Exception('Failed to delete item. It might not exist.');
      }
    } catch (e) {
      // Revert if it fails
      _items.insert(index, oldItem);
      notifyListeners();
      rethrow;
    }
  }

  Future<void> clearBoughtItems() async {
    final oldItems = List<Item>.from(_items);
    
    // Optimistic Update
    _items.removeWhere((item) => item.bought);
    notifyListeners();

    try {
      final response = await http.delete(
        Uri.parse('$baseUrl/bought'),
        headers: headers,
      );
      
      if (response.statusCode == 200) {
        // Re-fetch in background to ensure sync
        fetchItems();
      } else {
        throw Exception('Failed to clear bought items');
      }
    } catch (e) {
      // Revert if it fails
      _items = oldItems;
      notifyListeners();
      rethrow;
    }
  }
}
