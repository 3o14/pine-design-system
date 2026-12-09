import React from "react";

/**
 * Whether a node renders anything visible. Empty wrappers would add a gap to the layout.
 * `Children.toArray` drops null, undefined, and booleans and flattens arrays, so an empty
 * list (`items.map(...)` over no items) counts as empty. Fragments are checked by their
 * children, since `<></>` renders nothing.
 */
export const isRenderable = (node: React.ReactNode): boolean =>
	React.Children.toArray(node).some((child) => {
		if (child === "") return false;
		if (React.isValidElement<{ children?: React.ReactNode }>(child) && child.type === React.Fragment) {
			return isRenderable(child.props.children);
		}
		return true;
	});
