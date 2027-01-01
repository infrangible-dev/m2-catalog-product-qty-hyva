# Infrangible Catalog Product Qty Hyvä

Shows the price on the product page as the total for the entered quantity in stores with a Hyvä theme, like
[Catalog Product Qty](https://www.infrangible.dev/modules/catalog-product-qty) in Luma.

## Features

- All prices of the product are multiplied: the price with its options, the old price of a special offer and the
  price without tax.
- Tier prices apply as soon as the quantity is reached, also for the variants of configurable products.
- The price of one piece can be shown next to the price and at the quantity field.

## How it works

- The module extends the price component of Hyvä and replaces none of its templates, so it also works with templates
  that a theme has changed. It works with the CSP version of the theme, too.
- The totals are only shown on the product page; the cart is calculated by Magento.

## Configuration

The module has no settings of its own, it uses the ones of the base module: Stores > Configuration > Infrangible
Solutions > Catalog Product Qty.

## Requirements

- Magento Open Source or Adobe Commerce 2.4.6 or newer
- PHP 8.1 or newer
- Hyvä Theme 1.3.11 or newer
- `infrangible/m2-catalog-product-qty` 2.0

## Installation

```bash
composer require infrangible/m2-catalog-product-qty-hyva
bin/magento module:enable Infrangible_CatalogProductQtyHyva
bin/magento setup:upgrade
```

In production mode, also run `bin/magento setup:di:compile` and `bin/magento setup:static-content:deploy`.

Generate the styles of the Hyvä theme again afterwards (`bin/magento hyva:config:generate`, then `npm run build` in the
folder `web/tailwind` of the theme).

## License

Infrangible Catalog Product Qty Hyvä is licensed under the MIT License - see the LICENSE file for details.
