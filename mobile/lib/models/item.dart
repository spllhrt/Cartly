class Item {
  final String id;
  final String name;
  final int quantity;
  final bool bought;
  final String category;

  Item({
    required this.id,
    required this.name,
    required this.quantity,
    required this.bought,
    required this.category,
  });

  factory Item.fromJson(Map<String, dynamic> json) {
    return Item(
      id: json['id'],
      name: json['name'],
      quantity: json['quantity'],
      bought: json['bought'] ?? false,
      category: json['category'] ?? 'Uncategorized',
    );
  }
}
