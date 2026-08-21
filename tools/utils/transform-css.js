import postcss from 'postcss';
import selectorParser from 'postcss-selector-parser';

/**
 * Transform CSS selectors by replacing class names present in the mapping dictionary.
 *
 * @param {string} cssContent
 * @param {Record<string, string>} mapping
 * @returns {Promise<string>} transformed CSS content
 */
export async function transformCss(cssContent, mapping = {}) {
    if (!cssContent || Object.keys(mapping).length === 0) {
        return cssContent || '';
    }

    let root;
    try {
        root = postcss.parse(cssContent);
    } catch (_) {
        return cssContent;
    }

    root.walkRules(rule => {
        // Skip keyframe selectors (from, to, 0%)
        if (rule.parent?.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) {
            return;
        }

        try {
            const processor = selectorParser(selectors => {
                selectors.walkClasses(node => {
                    if (node && node.value && mapping[node.value]) {
                        node.value = mapping[node.value];
                    }
                });
            });

            rule.selector = processor.processSync(rule.selector);
        } catch (_) {
            // Ignore malformed selector rules silently
        }
    });

    return root.toString();
}
