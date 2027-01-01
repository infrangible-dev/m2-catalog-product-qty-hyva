/**
 * @author      Andreas Knollmann
 * @copyright   Copyright (c) 2014-2026 Softwareentwicklung Andreas Knollmann
 * @license     http://www.opensource.org/licenses/mit-license.php MIT
 */
/**
 * Shows the prices of the product page as the total for the entered quantity.
 *
 * Hyvä creates the component of the price with the global function "initPrice" and the ID of the product, also for
 * bundles. This script runs before Alpine.js starts and extends the component, so the templates of the theme stay as
 * they are. Hyvä already considers the tier prices of the quantity.
 */
(function () {
    'use strict';

    /**
     * The settings of the product page.
     *
     * @typedef {Object} QtyConfig
     * @property {Number} productId
     * @property {Boolean} showUnitPrice
     * @property {Boolean} showHint
     * @property {String} unitPriceText
     * @property {String} hintText with the placeholder %1
     */

    /**
     * The component of Hyvä for the price of the product page.
     *
     * @typedef {Object} PriceComponent
     * @property {Number|String} qty
     * @property {Number|Boolean} calculatedFinalPriceWithCustomOptions
     * @property {Number|Boolean} calculatedFinalPrice
     * @property {Number} initialFinalPrice
     * @property {HTMLElement} $root
     */

    /**
     * Returns the settings, which the template writes into the element of this script.
     *
     * @returns {QtyConfig}
     */
    function getConfig() {
        return JSON.parse(document.currentScript.dataset.catalogProductQty);
    }

    const config = getConfig(),
        functionName = 'initPrice' + config.productId,
        createComponent = window[functionName],
        // eslint-disable-next-line infrangible/known-window-properties -- Hyvä writes it into its pages
        hyva = window.hyva;

    /**
     * Returns the quantity of the component; an empty or invalid one counts as one piece.
     *
     * @param {PriceComponent} component
     * @returns {Number}
     */
    function getQty(component) {
        const qty = Number(component.qty);

        return qty > 0 ? qty : 1;
    }

    /**
     * Returns the functions of Hyvä with prices that are formatted as the total of the quantity.
     *
     * @param {Function} formatPrice
     * @param {Number} qty
     * @returns {Function}
     */
    function formatTotal(formatPrice, qty) {
        return function (price, ...options) {
            return formatPrice.call(hyva, price * qty, ...options);
        };
    }

    /**
     * Lets a function of the component format totals. Only functions that format prices are changed, because others
     * can trigger events for other parts of the page.
     *
     * @param {Function} original
     * @returns {Function}
     */
    function withTotals(original) {
        return function (...args) {
            const formatPrice = hyva.formatPrice;

            hyva.formatPrice = formatTotal(formatPrice, getQty(this));

            try {
                return original.apply(this, args);
            } finally {
                hyva.formatPrice = formatPrice;
            }
        };
    }

    /**
     * Shows the price of one piece with the selected options.
     *
     * @param {PriceComponent} component
     * @param {HTMLElement|null} unitPrice
     * @param {HTMLElement|null} hint
     */
    function showUnitPrice(component, unitPrice, hint) {
        const price = hyva.formatPrice(
                component.calculatedFinalPriceWithCustomOptions || component.calculatedFinalPrice ||
                component.initialFinalPrice
            ),
            qty = getQty(component);

        if (unitPrice) {
            unitPrice.textContent = price + ' ' + config.unitPriceText;
        }

        if (hint) {
            hint.textContent = qty > 1 ? config.hintText.replace('%1', function () {
                return price;
            }) : '';
        }
    }

    /**
     * Adds an element for the unit price behind another one.
     *
     * @param {Element|null} element
     * @param {String} className
     * @returns {HTMLElement|null}
     */
    function addBehind(element, className) {
        const result = document.createElement('span');

        if (!element) {
            return null;
        }

        result.className = className;
        element.after(result);

        return result;
    }

    if (typeof createComponent !== 'function') {
        return;
    }

    window[functionName] = function () {
        const component = createComponent.apply(this, arguments),
            init = component.init;

        Object.keys(component).forEach(function (key) {
            if (typeof component[key] === 'function' && component[key].toString().includes('formatPrice(')) {
                component[key] = withTotals(component[key]);
            }
        });

        // Templates that format a price themselves find this object instead of the global one.
        Object.defineProperty(component, 'hyva', {
            configurable: true,
            enumerable: true,
            get: function () {
                return Object.assign({}, hyva, { formatPrice: formatTotal(hyva.formatPrice, getQty(this)) });
            }
        });

        component.init = function () {
            const unitPrice = config.showUnitPrice ?
                    addBehind(this.$root, 'catalog-product-qty-unit-price') : null,
                hint = config.showHint ?
                    addBehind(document.querySelector('[name="qty"][form="product_addtocart_form"]'),
                        'catalog-product-qty-hint') : null;

            if (init) {
                init.call(this);
            }

            if (unitPrice || hint) {
                // eslint-disable-next-line infrangible/known-window-properties -- Hyvä writes it into its pages
                window.Alpine.effect(() => showUnitPrice(this, unitPrice, hint));
            }
        };

        return component;
    };
}());
