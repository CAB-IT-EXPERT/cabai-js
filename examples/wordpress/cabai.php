<?php
/**
 * Plugin Name: CAB AI — Widget example
 * Description: Simple public assistant only. For signed sessions, use the complete Studio snippet and a server endpoint.
 * Version: 1.0.0
 */
defined('ABSPATH') || exit;
add_action('wp_footer', static function () {
    // Define CABAI_PUBLIC_ASSISTANT in wp-config.php. Never use your server API credential here.
    if (!defined('CABAI_PUBLIC_ASSISTANT') || !CABAI_PUBLIC_ASSISTANT || is_admin()) {
        return;
    }
    printf(
        '<script async src="https://embed.cab-it.ro/v1/widget.js" data-assistant="%s"></script>',
        esc_attr(CABAI_PUBLIC_ASSISTANT)
    );
});
