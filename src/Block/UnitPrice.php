<?php

declare(strict_types=1);

/**
 * @author      Andreas Knollmann
 * @copyright   Copyright (c) 2014-2026 Softwareentwicklung Andreas Knollmann
 * @license     http://www.opensource.org/licenses/mit-license.php MIT
 */

namespace Infrangible\CatalogProductQtyHyva\Block;

use FeWeDev\Base\Json;
use FeWeDev\Base\Variables;
use Hyva\Theme\ViewModel\CurrentProduct;
use Infrangible\Core\Helper\Stores;
use Magento\Framework\View\Element\Template;
use Magento\Framework\View\Element\Template\Context;

/**
 * Gives the script of the product page its settings.
 */
class UnitPrice extends Template
{
    private const PATH = 'infrangible_catalogproductqty/product_view/';

    /**
     * @param Context $context
     * @param CurrentProduct $currentProduct
     * @param Json $json
     * @param Stores $storeHelper
     * @param Variables $variables
     * @param array $data
     *
     * @phpstan-param array<string, mixed> $data
     */
    public function __construct(
        Context $context,
        protected CurrentProduct $currentProduct,
        protected Json $json,
        protected Stores $storeHelper,
        protected Variables $variables,
        array $data = []
    ) {
        parent::__construct($context, $data);
    }

    /**
     * Returns the settings as JSON, or nothing without a product.
     *
     * Bundles already show the price range of one piece, so they have no unit price next to the price.
     *
     * @return string
     */
    public function getConfigJson(): string
    {
        if (! $this->currentProduct->exists()) {
            return '';
        }

        $product = $this->currentProduct->get();

        return $this->json->encode([
            'productId'     => $this->variables->intValue($product->getId()),
            'showUnitPrice' => $product->getTypeId() !== 'bundle' &&
                $this->storeHelper->getStoreConfigFlag(self::PATH . 'show_unit_price'),
            'showHint'      => $this->storeHelper->getStoreConfigFlag(self::PATH . 'show_unit_price_hint'),
            'unitPriceText' => __('per item')->render(),
            'hintText'      => __('%1 / item', '%1')->render()
        ]) ?? '';
    }
}
