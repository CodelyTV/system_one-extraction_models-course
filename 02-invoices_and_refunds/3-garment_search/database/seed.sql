insert into users (id, name, email)
values
	('user-a1c92f04', 'AI Builder', 'aibuilder@codely.com'),
	('user-7e3b19a2', 'Pablo Rodríguez', 'pablo.rodriguez@codely.com'),
	('user-4d6f8c11', 'Javier Ferrer', 'javier.ferrer@codely.com'),
	('user-9b2e5a77', 'Rafa Gómez', 'rafa.gomez@codely.com');

insert into products (id, name, collection, category, description, price_amount, price_currency, badges, accent)
values
	('hexagonal-overshirt', 'Hexagonal Overshirt', 'Architecture Drop', 'Overshirts', 'Structured overshirt with a technical drape. The layer you throw on when the mid-season weather throws uncaught exceptions.', 89, 'EUR', array['Low stock'], 'green'),
	('event-storm-knit', 'Event Storm Knit', 'Architecture Drop', 'Sweatshirts', 'Compact knit with a soft feel and raised texture. To keep your cool when the event storming session gets out of hand.', 69, 'EUR', array['Limited edition'], 'violet'),
	('domain-event-tee', 'Domain Event Tee', 'Architecture Drop', 'T-shirts', 'Heavyweight cotton tee with a relaxed body. A solid staple, like a test that never fails.', 39, 'EUR', array['New'], 'green'),
	('aggregate-hoodie', 'Aggregate Hoodie', 'Architecture Drop', 'Sweatshirts', 'Hoodie with a brushed interior and a loose fit. The comfort of a deploy Friday where everything goes right.', 95, 'EUR', array[]::text[], 'violet'),
	('bounded-context-trousers', 'Bounded Context Trousers', 'Core Wardrobe', 'Trousers', 'Relaxed-fit trousers with an elastic waist. Comfortable and with well-defined boundaries, no context leaks.', 79, 'EUR', array[]::text[], 'yellow'),
	('refactor-utility-vest', 'Refactor Utility Vest', 'Core Wardrobe', 'Outerwear', 'Lightweight utility vest with modular pockets. Strip away what you do not need and keep only the essentials.', 99, 'EUR', array['New'], 'pink'),
	('value-object-shirt', 'Value Object Shirt', 'Core Wardrobe', 'Shirts', 'Poplin shirt with a clean collar and a regular fit. Immutable and reliable: it always looks good.', 59, 'EUR', array[]::text[], 'yellow'),
	('ubiquitous-chinos', 'Ubiquitous Chinos', 'Core Wardrobe', 'Trousers', 'Versatile cotton chinos with a tapered leg. The common language of your wardrobe: they work for everything.', 65, 'EUR', array['Low stock'], 'pink'),
	('observability-jacket', 'Observability Jacket', 'Signal Series', 'Outerwear', 'Water-repellent shell jacket with sealed seams. Keeps you dry even when the day goes red.', 129, 'EUR', array['Limited edition'], 'green'),
	('circuit-breaker-knit', 'Circuit Breaker Knit', 'Signal Series', 'Sweatshirts', 'Medium-weight merino-blend crewneck sweater. Breaks the cold before it propagates.', 75, 'EUR', array['New'], 'violet');

insert into product_variants (id, product_id, color, color_hex, size, online_stock, chest, length)
values
	('hexagonal-overshirt-ink-s', 'hexagonal-overshirt', 'Moss', '#6d7a4f', 'S', 3, 108, 71),
	('hexagonal-overshirt-ink-m', 'hexagonal-overshirt', 'Moss', '#6d7a4f', 'M', 2, 112, 73),
	('hexagonal-overshirt-ink-l', 'hexagonal-overshirt', 'Moss', '#6d7a4f', 'L', 0, 116, 75),
	('hexagonal-overshirt-moss-s', 'hexagonal-overshirt', 'Indigo', '#35415c', 'S', 4, 108, 71),
	('hexagonal-overshirt-moss-m', 'hexagonal-overshirt', 'Indigo', '#35415c', 'M', 1, 112, 73),
	('event-storm-knit-black-s', 'event-storm-knit', 'Black', '#1a1a1a', 'S', 7, 96, 62),
	('event-storm-knit-black-m', 'event-storm-knit', 'Black', '#1a1a1a', 'M', 4, 100, 64),
	('event-storm-knit-black-l', 'event-storm-knit', 'Black', '#1a1a1a', 'L', 0, 104, 66),
	('event-storm-knit-ecru-s', 'event-storm-knit', 'Ecru', '#e7dfc9', 'S', 2, 96, 62),
	('event-storm-knit-ecru-m', 'event-storm-knit', 'Ecru', '#e7dfc9', 'M', 2, 100, 64),
	('domain-event-tee-white-s', 'domain-event-tee', 'White', '#f4f3ee', 'S', 12, 100, 68),
	('domain-event-tee-white-m', 'domain-event-tee', 'White', '#f4f3ee', 'M', 10, 104, 70),
	('domain-event-tee-white-l', 'domain-event-tee', 'White', '#f4f3ee', 'L', 6, 108, 72),
	('domain-event-tee-navy-m', 'domain-event-tee', 'Navy', '#26364f', 'M', 8, 104, 70),
	('domain-event-tee-navy-l', 'domain-event-tee', 'Navy', '#26364f', 'L', 4, 108, 72),
	('aggregate-hoodie-graphite-s', 'aggregate-hoodie', 'Camel', '#c19a6b', 'S', 5, 112, 68),
	('aggregate-hoodie-graphite-m', 'aggregate-hoodie', 'Camel', '#c19a6b', 'M', 3, 116, 70),
	('aggregate-hoodie-graphite-l', 'aggregate-hoodie', 'Camel', '#c19a6b', 'L', 2, 120, 72),
	('aggregate-hoodie-sand-m', 'aggregate-hoodie', 'Stone', '#b7ae9e', 'M', 4, 116, 70),
	('bounded-context-trousers-navy-s', 'bounded-context-trousers', 'Khaki', '#7f7448', 'S', 6, 78, 102),
	('bounded-context-trousers-navy-m', 'bounded-context-trousers', 'Khaki', '#7f7448', 'M', 6, 82, 104),
	('bounded-context-trousers-navy-l', 'bounded-context-trousers', 'Khaki', '#7f7448', 'L', 3, 86, 106),
	('bounded-context-trousers-stone-m', 'bounded-context-trousers', 'Stone', '#b7ae9e', 'M', 5, 82, 104),
	('refactor-utility-vest-graphite-s', 'refactor-utility-vest', 'Camel', '#c19a6b', 'S', 5, 104, 64),
	('refactor-utility-vest-graphite-m', 'refactor-utility-vest', 'Camel', '#c19a6b', 'M', 3, 108, 66),
	('refactor-utility-vest-sand-m', 'refactor-utility-vest', 'Stone', '#b7ae9e', 'M', 2, 108, 66),
	('value-object-shirt-white-s', 'value-object-shirt', 'Chambray', '#6f8bad', 'S', 8, 100, 74),
	('value-object-shirt-white-m', 'value-object-shirt', 'Chambray', '#6f8bad', 'M', 6, 104, 76),
	('value-object-shirt-white-l', 'value-object-shirt', 'Chambray', '#6f8bad', 'L', 4, 108, 78),
	('value-object-shirt-blue-m', 'value-object-shirt', 'Sky', '#bcd6e8', 'M', 5, 104, 76),
	('ubiquitous-chinos-olive-s', 'ubiquitous-chinos', 'Salmon', '#d98f7a', 'S', 2, 80, 102),
	('ubiquitous-chinos-olive-m', 'ubiquitous-chinos', 'Salmon', '#d98f7a', 'M', 1, 84, 104),
	('ubiquitous-chinos-sand-m', 'ubiquitous-chinos', 'Sand', '#cbb693', 'M', 3, 84, 104),
	('ubiquitous-chinos-sand-l', 'ubiquitous-chinos', 'Sand', '#cbb693', 'L', 0, 88, 106),
	('observability-jacket-black-m', 'observability-jacket', 'Black', '#1a1a1a', 'M', 3, 114, 72),
	('observability-jacket-black-l', 'observability-jacket', 'Black', '#1a1a1a', 'L', 2, 118, 74),
	('observability-jacket-olive-m', 'observability-jacket', 'Olive', '#6f6a3a', 'M', 2, 114, 72),
	('circuit-breaker-knit-charcoal-s', 'circuit-breaker-knit', 'Black', '#1a1a1a', 'S', 6, 98, 66),
	('circuit-breaker-knit-charcoal-m', 'circuit-breaker-knit', 'Black', '#1a1a1a', 'M', 5, 102, 68),
	('circuit-breaker-knit-rust-m', 'circuit-breaker-knit', 'Rust', '#9c4a2d', 'M', 3, 102, 68),
	('circuit-breaker-knit-rust-l', 'circuit-breaker-knit', 'Rust', '#9c4a2d', 'L', 2, 106, 70);

insert into checkouts (id, delivery_method, status)
values ('checkout-user-a1c92f04', 'home-delivery', 'draft');

insert into checkout_lines (checkout_id, product_id, variant_id, quantity)
values ('checkout-user-a1c92f04', 'hexagonal-overshirt', 'hexagonal-overshirt-ink-m', 1);

insert into products (id, name, collection, category, description, price_amount, price_currency, badges, accent)
values
	('pure-function-tee', 'Pure Function Tee', 'Core Wardrobe', 'T-shirts', 'Combed cotton tee with a clean drape. No side effects: put it on, it fits well, and always returns the same result.', 39, 'EUR', array['New'], 'violet'),
	('null-pointer-tee', 'Null Pointer Tee', 'Signal Series', 'T-shirts', 'Soft knit tee with a reinforced collar. The staple you can always point to without fear.', 35, 'EUR', array[]::text[], 'pink'),
	('idempotent-shirt', 'Idempotent Shirt', 'Architecture Drop', 'Shirts', 'Regular-fit poplin shirt. No matter how many times you put it on, the result is the same: impeccable.', 59, 'EUR', array['New'], 'yellow'),
	('merge-conflict-jeans', 'Merge Conflict Jeans', 'Signal Series', 'Trousers', 'Sturdy denim jeans with a straight cut. They resolve any conflict between comfort and style.', 85, 'EUR', array[]::text[], 'green'),
	('facade-overshirt', 'Facade Overshirt', 'Core Wardrobe', 'Overshirts', 'Lightweight overshirt that works as a mid-layer. A simple interface on the outside, cozy warmth on the inside.', 89, 'EUR', array['Limited edition'], 'pink');

insert into product_variants (id, product_id, color, color_hex, size, online_stock, chest, length)
values
	('pure-function-tee-black-s', 'pure-function-tee', 'Black', '#1a1a1a', 'S', 14, 102, 68),
	('pure-function-tee-black-m', 'pure-function-tee', 'Black', '#1a1a1a', 'M', 12, 106, 70),
	('pure-function-tee-black-l', 'pure-function-tee', 'Black', '#1a1a1a', 'L', 8, 110, 72),
	('pure-function-tee-white-m', 'pure-function-tee', 'White', '#f4f3ee', 'M', 9, 106, 70),
	('null-pointer-tee-black-s', 'null-pointer-tee', 'Black', '#1a1a1a', 'S', 11, 102, 68),
	('null-pointer-tee-black-m', 'null-pointer-tee', 'Black', '#1a1a1a', 'M', 9, 106, 70),
	('null-pointer-tee-black-l', 'null-pointer-tee', 'Black', '#1a1a1a', 'L', 5, 110, 72),
	('null-pointer-tee-navy-m', 'null-pointer-tee', 'Navy', '#26364f', 'M', 7, 106, 70),
	('idempotent-shirt-navy-s', 'idempotent-shirt', 'Navy', '#26364f', 'S', 7, 102, 74),
	('idempotent-shirt-navy-m', 'idempotent-shirt', 'Navy', '#26364f', 'M', 6, 106, 76),
	('idempotent-shirt-navy-l', 'idempotent-shirt', 'Navy', '#26364f', 'L', 3, 110, 78),
	('idempotent-shirt-white-m', 'idempotent-shirt', 'White', '#f4f3ee', 'M', 5, 106, 76),
	('merge-conflict-jeans-indigo-s', 'merge-conflict-jeans', 'Indigo', '#2f3b52', 'S', 6, 80, 102),
	('merge-conflict-jeans-indigo-m', 'merge-conflict-jeans', 'Indigo', '#2f3b52', 'M', 6, 84, 104),
	('merge-conflict-jeans-indigo-l', 'merge-conflict-jeans', 'Indigo', '#2f3b52', 'L', 4, 88, 106),
	('merge-conflict-jeans-black-m', 'merge-conflict-jeans', 'Black', '#1a1a1a', 'M', 5, 84, 104),
	('facade-overshirt-teal-s', 'facade-overshirt', 'Teal', '#4f8a8b', 'S', 5, 108, 71),
	('facade-overshirt-teal-m', 'facade-overshirt', 'Teal', '#4f8a8b', 'M', 4, 112, 73),
	('facade-overshirt-teal-l', 'facade-overshirt', 'Teal', '#4f8a8b', 'L', 2, 116, 75),
	('facade-overshirt-sand-m', 'facade-overshirt', 'Sand', '#cbb693', 'M', 3, 112, 73);

insert into product_variants (id, product_id, color, color_hex, size, online_stock, chest, length)
values
	('hexagonal-overshirt-ink-xs', 'hexagonal-overshirt', 'Moss', '#6d7a4f', 'XS', 0, 104, 69),
	('hexagonal-overshirt-ink-xl', 'hexagonal-overshirt', 'Moss', '#6d7a4f', 'XL', 5, 120, 77),
	('hexagonal-overshirt-moss-l', 'hexagonal-overshirt', 'Indigo', '#35415c', 'L', 3, 116, 75),
	('hexagonal-overshirt-black-s', 'hexagonal-overshirt', 'Black', '#1a1a1a', 'S', 0, 108, 71),
	('hexagonal-overshirt-black-m', 'hexagonal-overshirt', 'Black', '#1a1a1a', 'M', 8, 112, 73),
	('hexagonal-overshirt-black-l', 'hexagonal-overshirt', 'Black', '#1a1a1a', 'L', 6, 116, 75),
	('hexagonal-overshirt-black-xl', 'hexagonal-overshirt', 'Black', '#1a1a1a', 'XL', 4, 120, 77),
	('hexagonal-overshirt-sand-xs', 'hexagonal-overshirt', 'Sand', '#cbb693', 'XS', 0, 104, 69),
	('hexagonal-overshirt-sand-s', 'hexagonal-overshirt', 'Sand', '#cbb693', 'S', 0, 108, 71),
	('hexagonal-overshirt-sand-m', 'hexagonal-overshirt', 'Sand', '#cbb693', 'M', 7, 112, 73),
	('event-storm-knit-black-xs', 'event-storm-knit', 'Black', '#1a1a1a', 'XS', 8, 92, 60),
	('event-storm-knit-black-xl', 'event-storm-knit', 'Black', '#1a1a1a', 'XL', 6, 108, 68),
	('event-storm-knit-ecru-l', 'event-storm-knit', 'Ecru', '#e7dfc9', 'L', 4, 104, 66),
	('event-storm-knit-camel-s', 'event-storm-knit', 'Camel', '#c19a6b', 'S', 2, 96, 62),
	('event-storm-knit-camel-m', 'event-storm-knit', 'Camel', '#c19a6b', 'M', 0, 100, 64),
	('event-storm-knit-camel-l', 'event-storm-knit', 'Camel', '#c19a6b', 'L', 7, 104, 66),
	('event-storm-knit-camel-xl', 'event-storm-knit', 'Camel', '#c19a6b', 'XL', 5, 108, 68),
	('event-storm-knit-teal-xs', 'event-storm-knit', 'Teal', '#4f8a8b', 'XS', 3, 92, 60),
	('event-storm-knit-teal-s', 'event-storm-knit', 'Teal', '#4f8a8b', 'S', 1, 96, 62),
	('event-storm-knit-teal-m', 'event-storm-knit', 'Teal', '#4f8a8b', 'M', 8, 100, 64),
	('domain-event-tee-white-xs', 'domain-event-tee', 'White', '#f4f3ee', 'XS', 2, 96, 66),
	('domain-event-tee-white-xl', 'domain-event-tee', 'White', '#f4f3ee', 'XL', 7, 112, 74),
	('domain-event-tee-navy-s', 'domain-event-tee', 'Navy', '#26364f', 'S', 5, 100, 68),
	('domain-event-tee-chambray-s', 'domain-event-tee', 'Chambray', '#6f8bad', 'S', 3, 100, 68),
	('domain-event-tee-chambray-m', 'domain-event-tee', 'Chambray', '#6f8bad', 'M', 1, 104, 70),
	('domain-event-tee-chambray-l', 'domain-event-tee', 'Chambray', '#6f8bad', 'L', 8, 108, 72),
	('domain-event-tee-chambray-xl', 'domain-event-tee', 'Chambray', '#6f8bad', 'XL', 6, 112, 74),
	('domain-event-tee-camel-xs', 'domain-event-tee', 'Camel', '#c19a6b', 'XS', 0, 96, 66),
	('domain-event-tee-camel-s', 'domain-event-tee', 'Camel', '#c19a6b', 'S', 2, 100, 68),
	('domain-event-tee-camel-m', 'domain-event-tee', 'Camel', '#c19a6b', 'M', 0, 104, 70),
	('aggregate-hoodie-graphite-xs', 'aggregate-hoodie', 'Camel', '#c19a6b', 'XS', 2, 108, 66),
	('aggregate-hoodie-graphite-xl', 'aggregate-hoodie', 'Camel', '#c19a6b', 'XL', 8, 124, 74),
	('aggregate-hoodie-sand-s', 'aggregate-hoodie', 'Stone', '#b7ae9e', 'S', 6, 112, 68),
	('aggregate-hoodie-sand-l', 'aggregate-hoodie', 'Stone', '#b7ae9e', 'L', 4, 120, 72),
	('aggregate-hoodie-moss-s', 'aggregate-hoodie', 'Moss', '#6d7a4f', 'S', 2, 112, 68),
	('aggregate-hoodie-moss-m', 'aggregate-hoodie', 'Moss', '#6d7a4f', 'M', 0, 116, 70),
	('aggregate-hoodie-moss-l', 'aggregate-hoodie', 'Moss', '#6d7a4f', 'L', 7, 120, 72),
	('aggregate-hoodie-moss-xl', 'aggregate-hoodie', 'Moss', '#6d7a4f', 'XL', 5, 124, 74),
	('aggregate-hoodie-sky-xs', 'aggregate-hoodie', 'Sky', '#bcd6e8', 'XS', 3, 108, 66),
	('aggregate-hoodie-sky-s', 'aggregate-hoodie', 'Sky', '#bcd6e8', 'S', 1, 112, 68),
	('aggregate-hoodie-sky-m', 'aggregate-hoodie', 'Sky', '#bcd6e8', 'M', 8, 116, 70),
	('bounded-context-trousers-navy-xs', 'bounded-context-trousers', 'Khaki', '#7f7448', 'XS', 2, 74, 100),
	('bounded-context-trousers-navy-xl', 'bounded-context-trousers', 'Khaki', '#7f7448', 'XL', 7, 90, 108),
	('bounded-context-trousers-stone-s', 'bounded-context-trousers', 'Stone', '#b7ae9e', 'S', 5, 78, 102),
	('bounded-context-trousers-stone-l', 'bounded-context-trousers', 'Stone', '#b7ae9e', 'L', 3, 86, 106),
	('bounded-context-trousers-salmon-s', 'bounded-context-trousers', 'Salmon', '#d98f7a', 'S', 1, 78, 102),
	('bounded-context-trousers-salmon-m', 'bounded-context-trousers', 'Salmon', '#d98f7a', 'M', 8, 82, 104),
	('bounded-context-trousers-salmon-l', 'bounded-context-trousers', 'Salmon', '#d98f7a', 'L', 6, 86, 106),
	('bounded-context-trousers-salmon-xl', 'bounded-context-trousers', 'Salmon', '#d98f7a', 'XL', 4, 90, 108),
	('bounded-context-trousers-olive-xs', 'bounded-context-trousers', 'Olive', '#6f6a3a', 'XS', 2, 74, 100),
	('bounded-context-trousers-olive-s', 'bounded-context-trousers', 'Olive', '#6f6a3a', 'S', 0, 78, 102),
	('bounded-context-trousers-olive-m', 'bounded-context-trousers', 'Olive', '#6f6a3a', 'M', 7, 82, 104),
	('refactor-utility-vest-graphite-xs', 'refactor-utility-vest', 'Camel', '#c19a6b', 'XS', 8, 100, 62),
	('refactor-utility-vest-graphite-l', 'refactor-utility-vest', 'Camel', '#c19a6b', 'L', 6, 112, 68),
	('refactor-utility-vest-graphite-xl', 'refactor-utility-vest', 'Camel', '#c19a6b', 'XL', 4, 116, 70),
	('refactor-utility-vest-sand-s', 'refactor-utility-vest', 'Stone', '#b7ae9e', 'S', 2, 104, 64),
	('refactor-utility-vest-sand-l', 'refactor-utility-vest', 'Stone', '#b7ae9e', 'L', 0, 112, 68),
	('refactor-utility-vest-white-s', 'refactor-utility-vest', 'White', '#f4f3ee', 'S', 7, 104, 64),
	('refactor-utility-vest-white-m', 'refactor-utility-vest', 'White', '#f4f3ee', 'M', 5, 108, 66),
	('refactor-utility-vest-white-l', 'refactor-utility-vest', 'White', '#f4f3ee', 'L', 3, 112, 68),
	('refactor-utility-vest-white-xl', 'refactor-utility-vest', 'White', '#f4f3ee', 'XL', 1, 116, 70),
	('refactor-utility-vest-salmon-xs', 'refactor-utility-vest', 'Salmon', '#d98f7a', 'XS', 8, 100, 62),
	('refactor-utility-vest-salmon-s', 'refactor-utility-vest', 'Salmon', '#d98f7a', 'S', 6, 104, 64),
	('refactor-utility-vest-salmon-m', 'refactor-utility-vest', 'Salmon', '#d98f7a', 'M', 4, 108, 66),
	('value-object-shirt-white-xs', 'value-object-shirt', 'Chambray', '#6f8bad', 'XS', 5, 96, 72),
	('value-object-shirt-white-xl', 'value-object-shirt', 'Chambray', '#6f8bad', 'XL', 3, 112, 80),
	('value-object-shirt-blue-s', 'value-object-shirt', 'Sky', '#bcd6e8', 'S', 1, 100, 74),
	('value-object-shirt-blue-l', 'value-object-shirt', 'Sky', '#bcd6e8', 'L', 8, 108, 78),
	('value-object-shirt-stone-s', 'value-object-shirt', 'Stone', '#b7ae9e', 'S', 6, 100, 74),
	('value-object-shirt-stone-m', 'value-object-shirt', 'Stone', '#b7ae9e', 'M', 4, 104, 76),
	('value-object-shirt-stone-l', 'value-object-shirt', 'Stone', '#b7ae9e', 'L', 2, 108, 78),
	('value-object-shirt-stone-xl', 'value-object-shirt', 'Stone', '#b7ae9e', 'XL', 0, 112, 80),
	('value-object-shirt-navy-xs', 'value-object-shirt', 'Navy', '#26364f', 'XS', 7, 96, 72),
	('value-object-shirt-navy-s', 'value-object-shirt', 'Navy', '#26364f', 'S', 5, 100, 74),
	('value-object-shirt-navy-m', 'value-object-shirt', 'Navy', '#26364f', 'M', 3, 104, 76),
	('ubiquitous-chinos-olive-xs', 'ubiquitous-chinos', 'Salmon', '#d98f7a', 'XS', 4, 76, 100),
	('ubiquitous-chinos-olive-l', 'ubiquitous-chinos', 'Salmon', '#d98f7a', 'L', 2, 88, 106),
	('ubiquitous-chinos-olive-xl', 'ubiquitous-chinos', 'Salmon', '#d98f7a', 'XL', 0, 92, 108),
	('ubiquitous-chinos-sand-s', 'ubiquitous-chinos', 'Sand', '#cbb693', 'S', 7, 80, 102),
	('ubiquitous-chinos-teal-s', 'ubiquitous-chinos', 'Teal', '#4f8a8b', 'S', 5, 80, 102),
	('ubiquitous-chinos-teal-m', 'ubiquitous-chinos', 'Teal', '#4f8a8b', 'M', 3, 84, 104),
	('ubiquitous-chinos-teal-l', 'ubiquitous-chinos', 'Teal', '#4f8a8b', 'L', 1, 88, 106),
	('ubiquitous-chinos-teal-xl', 'ubiquitous-chinos', 'Teal', '#4f8a8b', 'XL', 8, 92, 108),
	('ubiquitous-chinos-stone-xs', 'ubiquitous-chinos', 'Stone', '#b7ae9e', 'XS', 6, 76, 100),
	('ubiquitous-chinos-stone-s', 'ubiquitous-chinos', 'Stone', '#b7ae9e', 'S', 4, 80, 102),
	('ubiquitous-chinos-stone-m', 'ubiquitous-chinos', 'Stone', '#b7ae9e', 'M', 2, 84, 104),
	('observability-jacket-black-xs', 'observability-jacket', 'Black', '#1a1a1a', 'XS', 3, 106, 68),
	('observability-jacket-black-s', 'observability-jacket', 'Black', '#1a1a1a', 'S', 1, 110, 70),
	('observability-jacket-black-xl', 'observability-jacket', 'Black', '#1a1a1a', 'XL', 8, 122, 76),
	('observability-jacket-olive-s', 'observability-jacket', 'Olive', '#6f6a3a', 'S', 6, 110, 70),
	('observability-jacket-olive-l', 'observability-jacket', 'Olive', '#6f6a3a', 'L', 4, 118, 74),
	('observability-jacket-navy-s', 'observability-jacket', 'Navy', '#26364f', 'S', 2, 110, 70),
	('observability-jacket-navy-m', 'observability-jacket', 'Navy', '#26364f', 'M', 0, 114, 72),
	('observability-jacket-navy-l', 'observability-jacket', 'Navy', '#26364f', 'L', 7, 118, 74),
	('observability-jacket-navy-xl', 'observability-jacket', 'Navy', '#26364f', 'XL', 5, 122, 76),
	('observability-jacket-rust-xs', 'observability-jacket', 'Rust', '#9c4a2d', 'XS', 3, 106, 68),
	('observability-jacket-rust-s', 'observability-jacket', 'Rust', '#9c4a2d', 'S', 1, 110, 70),
	('observability-jacket-rust-m', 'observability-jacket', 'Rust', '#9c4a2d', 'M', 8, 114, 72),
	('circuit-breaker-knit-charcoal-xs', 'circuit-breaker-knit', 'Black', '#1a1a1a', 'XS', 2, 94, 64),
	('circuit-breaker-knit-charcoal-l', 'circuit-breaker-knit', 'Black', '#1a1a1a', 'L', 7, 106, 70),
	('circuit-breaker-knit-charcoal-xl', 'circuit-breaker-knit', 'Black', '#1a1a1a', 'XL', 5, 110, 72),
	('circuit-breaker-knit-rust-s', 'circuit-breaker-knit', 'Rust', '#9c4a2d', 'S', 3, 98, 66),
	('circuit-breaker-knit-stone-s', 'circuit-breaker-knit', 'Stone', '#b7ae9e', 'S', 1, 98, 66),
	('circuit-breaker-knit-stone-m', 'circuit-breaker-knit', 'Stone', '#b7ae9e', 'M', 8, 102, 68),
	('circuit-breaker-knit-stone-l', 'circuit-breaker-knit', 'Stone', '#b7ae9e', 'L', 6, 106, 70),
	('circuit-breaker-knit-stone-xl', 'circuit-breaker-knit', 'Stone', '#b7ae9e', 'XL', 4, 110, 72),
	('circuit-breaker-knit-white-xs', 'circuit-breaker-knit', 'White', '#f4f3ee', 'XS', 2, 94, 64),
	('circuit-breaker-knit-white-s', 'circuit-breaker-knit', 'White', '#f4f3ee', 'S', 0, 98, 66),
	('circuit-breaker-knit-white-m', 'circuit-breaker-knit', 'White', '#f4f3ee', 'M', 7, 102, 68),
	('pure-function-tee-black-xs', 'pure-function-tee', 'Black', '#1a1a1a', 'XS', 8, 98, 66),
	('pure-function-tee-black-xl', 'pure-function-tee', 'Black', '#1a1a1a', 'XL', 6, 114, 74),
	('pure-function-tee-white-s', 'pure-function-tee', 'White', '#f4f3ee', 'S', 4, 102, 68),
	('pure-function-tee-white-l', 'pure-function-tee', 'White', '#f4f3ee', 'L', 2, 110, 72),
	('pure-function-tee-sky-s', 'pure-function-tee', 'Sky', '#bcd6e8', 'S', 0, 102, 68),
	('pure-function-tee-sky-m', 'pure-function-tee', 'Sky', '#bcd6e8', 'M', 7, 106, 70),
	('pure-function-tee-sky-l', 'pure-function-tee', 'Sky', '#bcd6e8', 'L', 5, 110, 72),
	('pure-function-tee-sky-xl', 'pure-function-tee', 'Sky', '#bcd6e8', 'XL', 3, 114, 74),
	('pure-function-tee-stone-xs', 'pure-function-tee', 'Stone', '#b7ae9e', 'XS', 1, 98, 66),
	('pure-function-tee-stone-s', 'pure-function-tee', 'Stone', '#b7ae9e', 'S', 8, 102, 68),
	('pure-function-tee-stone-m', 'pure-function-tee', 'Stone', '#b7ae9e', 'M', 6, 106, 70),
	('null-pointer-tee-black-xs', 'null-pointer-tee', 'Black', '#1a1a1a', 'XS', 7, 98, 66),
	('null-pointer-tee-black-xl', 'null-pointer-tee', 'Black', '#1a1a1a', 'XL', 5, 114, 74),
	('null-pointer-tee-navy-s', 'null-pointer-tee', 'Navy', '#26364f', 'S', 3, 102, 68),
	('null-pointer-tee-navy-l', 'null-pointer-tee', 'Navy', '#26364f', 'L', 1, 110, 72),
	('null-pointer-tee-khaki-s', 'null-pointer-tee', 'Khaki', '#7f7448', 'S', 8, 102, 68),
	('null-pointer-tee-khaki-m', 'null-pointer-tee', 'Khaki', '#7f7448', 'M', 6, 106, 70),
	('null-pointer-tee-khaki-l', 'null-pointer-tee', 'Khaki', '#7f7448', 'L', 4, 110, 72),
	('null-pointer-tee-khaki-xl', 'null-pointer-tee', 'Khaki', '#7f7448', 'XL', 2, 114, 74),
	('null-pointer-tee-chambray-xs', 'null-pointer-tee', 'Chambray', '#6f8bad', 'XS', 0, 98, 66),
	('null-pointer-tee-chambray-s', 'null-pointer-tee', 'Chambray', '#6f8bad', 'S', 7, 102, 68),
	('null-pointer-tee-chambray-m', 'null-pointer-tee', 'Chambray', '#6f8bad', 'M', 5, 106, 70),
	('idempotent-shirt-navy-xs', 'idempotent-shirt', 'Navy', '#26364f', 'XS', 6, 98, 72),
	('idempotent-shirt-navy-xl', 'idempotent-shirt', 'Navy', '#26364f', 'XL', 4, 114, 80),
	('idempotent-shirt-white-s', 'idempotent-shirt', 'White', '#f4f3ee', 'S', 2, 102, 74),
	('idempotent-shirt-white-l', 'idempotent-shirt', 'White', '#f4f3ee', 'L', 0, 110, 78),
	('idempotent-shirt-rust-s', 'idempotent-shirt', 'Rust', '#9c4a2d', 'S', 7, 102, 74),
	('idempotent-shirt-rust-m', 'idempotent-shirt', 'Rust', '#9c4a2d', 'M', 5, 106, 76),
	('idempotent-shirt-rust-l', 'idempotent-shirt', 'Rust', '#9c4a2d', 'L', 3, 110, 78),
	('idempotent-shirt-rust-xl', 'idempotent-shirt', 'Rust', '#9c4a2d', 'XL', 1, 114, 80),
	('idempotent-shirt-olive-xs', 'idempotent-shirt', 'Olive', '#6f6a3a', 'XS', 8, 98, 72),
	('idempotent-shirt-olive-s', 'idempotent-shirt', 'Olive', '#6f6a3a', 'S', 6, 102, 74),
	('idempotent-shirt-olive-m', 'idempotent-shirt', 'Olive', '#6f6a3a', 'M', 4, 106, 76),
	('merge-conflict-jeans-indigo-xs', 'merge-conflict-jeans', 'Indigo', '#2f3b52', 'XS', 5, 76, 100),
	('merge-conflict-jeans-indigo-xl', 'merge-conflict-jeans', 'Indigo', '#2f3b52', 'XL', 3, 92, 108),
	('merge-conflict-jeans-black-s', 'merge-conflict-jeans', 'Black', '#1a1a1a', 'S', 1, 80, 102),
	('merge-conflict-jeans-black-l', 'merge-conflict-jeans', 'Black', '#1a1a1a', 'L', 8, 88, 106),
	('merge-conflict-jeans-rust-s', 'merge-conflict-jeans', 'Rust', '#9c4a2d', 'S', 6, 80, 102),
	('merge-conflict-jeans-rust-m', 'merge-conflict-jeans', 'Rust', '#9c4a2d', 'M', 4, 84, 104),
	('merge-conflict-jeans-rust-l', 'merge-conflict-jeans', 'Rust', '#9c4a2d', 'L', 2, 88, 106),
	('merge-conflict-jeans-rust-xl', 'merge-conflict-jeans', 'Rust', '#9c4a2d', 'XL', 0, 92, 108),
	('merge-conflict-jeans-moss-xs', 'merge-conflict-jeans', 'Moss', '#6d7a4f', 'XS', 7, 76, 100),
	('merge-conflict-jeans-moss-s', 'merge-conflict-jeans', 'Moss', '#6d7a4f', 'S', 5, 80, 102),
	('merge-conflict-jeans-moss-m', 'merge-conflict-jeans', 'Moss', '#6d7a4f', 'M', 3, 84, 104),
	('facade-overshirt-teal-xs', 'facade-overshirt', 'Teal', '#4f8a8b', 'XS', 4, 104, 69),
	('facade-overshirt-teal-xl', 'facade-overshirt', 'Teal', '#4f8a8b', 'XL', 2, 120, 77),
	('facade-overshirt-sand-s', 'facade-overshirt', 'Sand', '#cbb693', 'S', 0, 108, 71),
	('facade-overshirt-sand-l', 'facade-overshirt', 'Sand', '#cbb693', 'L', 7, 116, 75),
	('facade-overshirt-khaki-s', 'facade-overshirt', 'Khaki', '#7f7448', 'S', 5, 108, 71),
	('facade-overshirt-khaki-m', 'facade-overshirt', 'Khaki', '#7f7448', 'M', 3, 112, 73),
	('facade-overshirt-khaki-l', 'facade-overshirt', 'Khaki', '#7f7448', 'L', 1, 116, 75),
	('facade-overshirt-khaki-xl', 'facade-overshirt', 'Khaki', '#7f7448', 'XL', 8, 120, 77),
	('facade-overshirt-sky-xs', 'facade-overshirt', 'Sky', '#bcd6e8', 'XS', 0, 104, 69),
	('facade-overshirt-sky-s', 'facade-overshirt', 'Sky', '#bcd6e8', 'S', 4, 108, 71),
	('facade-overshirt-sky-m', 'facade-overshirt', 'Sky', '#bcd6e8', 'M', 2, 112, 73);

insert into orders (id, user_id, delivery_method, subtotal_amount, currency, status, created_at)
select 'order-' || substr(md5(g::text || 'codely-atelier'), 1, 8),
	(array['user-a1c92f04', 'user-7e3b19a2', 'user-4d6f8c11', 'user-9b2e5a77'])[1 + (g % 4)],
	'home-delivery', 0, 'EUR', 'confirmed',
	now() - ((g * 2) || ' days')::interval - ((g % 24) || ' hours')::interval
from generate_series(1, 28) g;

with orders_seq as (
	select g, 'order-' || substr(md5(g::text || 'codely-atelier'), 1, 8) as order_id
	from generate_series(1, 28) g
),
variants_numbered as (
	select v.id as variant_id, v.product_id, p.price_amount,
		row_number() over (order by v.id) as rn, count(*) over () as total
	from product_variants v
	join products p on p.id = v.product_id
)
insert into order_lines (order_id, product_id, variant_id, quantity, unit_price_amount)
select o.order_id, vn.product_id, vn.variant_id, 1 + (o.g % 2), vn.price_amount
from orders_seq o
join variants_numbered vn on vn.rn = ((o.g * 7) % vn.total) + 1;

with orders_seq as (
	select g, 'order-' || substr(md5(g::text || 'codely-atelier'), 1, 8) as order_id
	from generate_series(1, 28) g
),
variants_numbered as (
	select v.id as variant_id, v.product_id, p.price_amount,
		row_number() over (order by v.id) as rn, count(*) over () as total
	from product_variants v
	join products p on p.id = v.product_id
)
insert into order_lines (order_id, product_id, variant_id, quantity, unit_price_amount)
select o.order_id, vn.product_id, vn.variant_id, 1, vn.price_amount
from orders_seq o
join variants_numbered vn on vn.rn = ((o.g * 13 + 5) % vn.total) + 1
where o.g % 2 = 0
on conflict (order_id, variant_id) do nothing;

update orders o
set subtotal_amount = coalesce((select sum(ol.quantity * ol.unit_price_amount) from order_lines ol where ol.order_id = o.id), 0)
where o.id like 'order-%';

with purchases as (
	select distinct o.user_id, ol.product_id, min(o.created_at) over (partition by o.user_id, ol.product_id) as purchased_at
	from orders o
	join order_lines ol on ol.order_id = o.id
	where o.user_id <> 'user-a1c92f04'
),
numbered as (
	select user_id, product_id, purchased_at,
		abs(hashtext(user_id || product_id)) as rn
	from purchases
)
insert into product_reviews (id, product_id, user_id, rating, comment, status, created_at)
select 'review-' || substr(md5(user_id || product_id), 1, 8),
	product_id,
	user_id,
	(array[5, 4, 5, 3, 4, 5, 2, 4])[1 + (rn % 8)],
	(array[
		'Great fit and the fabric feels premium.',
		'Runs a bit large, size down if you are between sizes.',
		'My new favourite piece. Wearing it every week.',
		'Nice design, but the colour is darker than in the photos.',
		null,
		'Super comfortable and survived the washing machine perfectly.',
		'Expected better stitching for the price.',
		'Got compliments the first day I wore it.'
	])[1 + (rn % 8)],
	'published',
	purchased_at + interval '3 days'
from numbered
on conflict (id) do nothing;
