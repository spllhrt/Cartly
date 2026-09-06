import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';
import 'package:cartly/main.dart';
import 'package:cartly/providers/shopping_list_provider.dart';

void main() {
  testWidgets('App renders correctly', (WidgetTester tester) async {
    await tester.pumpWidget(
      MultiProvider(
        providers: [
          ChangeNotifierProvider(create: (_) => ShoppingListProvider()),
        ],
        child: const CartlyApp(),
      ),
    );

    expect(find.byType(AppBar), findsOneWidget);
  });
}
