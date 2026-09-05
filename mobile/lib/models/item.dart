class Item {
  final String id;
  final String name;
  final int quantity;
  final bool bought;

  Item({
    required this.id,
    required this.name,
    required this.quantity,
    required this.bought,
  });

  factory Item.fromJson(Map<String, dynamic> json) {
    return Item(
      id: json['id'],
      name: json['name'],
      quantity: json['quantity'],
      bought: json['bought'] ?? false,
    );
  }
}
