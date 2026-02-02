# Button Style Guide

## Overview

All button styles have been centralized in `/src/components/Button.css` and use design tokens for consistency. The button system provides a comprehensive set of variants, sizes, and states.

## Import

Button styles are automatically imported in `/src/main.jsx` and are available throughout the application.

## Basic Usage

### Default Button

```jsx
<button>Click Me</button>
```

Default buttons use the primary green color (`--forest-deep`).

## Button Variants

### Primary Button (Green)

Default green button for primary actions.

```jsx
<button className="primary">Save Changes</button>
<button>Primary Action</button> {/* Same as above */}
```

**Use for**: Main actions, confirmations, submit buttons

### Secondary Button (White with Border)

White button with border for secondary actions.

```jsx
<button className="secondary">Cancel</button>
```

**Use for**: Cancel actions, alternative options, back buttons

### Danger Button (Red)

Red button for destructive actions.

```jsx
<button className="danger">Delete Article</button>
```

**Use for**: Delete, remove, destructive actions that need warning

### Success Button (Green Confirmation)

Green button for positive confirmations.

```jsx
<button className="success">Approve</button>
```

**Use for**: Approvals, confirmations, positive actions

### Ghost Button (Transparent)

Transparent button with border.

```jsx
<button className="ghost">More Options</button>
```

**Use for**: Tertiary actions, less important options

### Link Button (Styled as Link)

Button that looks like a link.

```jsx
<button className="link">Learn More</button>
```

**Use for**: Navigation, non-critical actions, inline actions

## Button Sizes

### Small Button

```jsx
<button className="sm">Small</button>
<button className="primary sm">Small Primary</button>
```

**Min height**: 36px
**Use for**: Compact UIs, tables, inline actions

### Default Button

Default size (no class needed).

**Min height**: 44px
**Use for**: Most use cases

### Large Button

```jsx
<button className="lg">Large Button</button>
<button className="primary lg">Large Primary</button>
```

**Min height**: 52px
**Use for**: Hero sections, important CTAs, emphasis

### Icon Button (Round)

```jsx
<button className="icon">
  <svg>...</svg>
</button>
```

**Size**: 44x44px
**Shape**: Circular
**Use for**: Icon-only actions (close, menu, etc.)

## Button States

### Hover State

Automatically applied on hover:
- Lifts up 1px
- Increases shadow
- Changes background color
- Shine animation effect

### Active State

Automatically applied on click:
- Returns to original position
- Reduces shadow

### Focus State

Automatically applied on keyboard focus:
- 3px green outline
- 2px offset for visibility

### Disabled State

```jsx
<button disabled>Cannot Click</button>
<button className="primary" disabled>Disabled Primary</button>
```

- 50% opacity
- No hover effects
- Cursor shows "not-allowed"

### Loading State

```jsx
<button className="loading">Saving...</button>
<button className="primary loading">Processing...</button>
```

- Shows spinner animation
- Text becomes transparent
- Prevents interactions

## Button Groups

### Horizontal Group

```jsx
<div className="button-group">
  <button className="primary">Save</button>
  <button className="secondary">Cancel</button>
  <button className="danger">Delete</button>
</div>
```

Buttons separated by spacing (`--space-sm`).

### Attached Group

```jsx
<div className="button-group-attached">
  <button>Left</button>
  <button>Middle</button>
  <button>Right</button>
</div>
```

Buttons connected with no gap, shared borders.

## Special Buttons

### Shuffle Button

Used in article grids for randomizing content.

```jsx
<button className="shuffle-button">Shuffle</button>
```

### Hamburger Button (Mobile Nav)

Automatically shown on mobile (<768px).

```jsx
<button className="hamburger-button">
  <svg>...</svg>
</button>
```

### Mobile Nav Close Button

Used in mobile navigation drawer.

```jsx
<button className="mobile-nav-close">
  <svg>...</svg>
</button>
```

### Donate Button

Special styling for donation CTAs.

```jsx
<a href="..." className="donate-button">Donate Now</a>
```

## Design Tokens Used

All buttons use the following design tokens:

### Colors
- `--forest-deep` - Primary button background
- `--forest-rich` - Hover state
- `--forest-medium` - Border accent
- `--pure-white` - White backgrounds/text
- `--off-white` - Hover backgrounds

### Spacing
- `--space-xs` - 8px - Icon gaps, small buttons
- `--space-sm` - 16px - Default button padding
- `--space-md` - 24px - Large button padding
- `--space-lg` - 32px - Button group gaps
- `--space-xl` - 48px - Large button padding

### Typography
- `--font-body` - Button font family
- `--font-size-xs` - Small buttons
- `--font-size-sm` - Default buttons
- `--font-size-base` - Large buttons

### Shadows
- `--shadow-base` - Default button shadow
- `--shadow-sm` - Active state
- `--shadow-md` - Elevated state
- `--shadow-hover` - Hover state
- `--shadow-lg` - Emphasized hover

### Transitions
- `--transition-fast` - 150ms - Quick interactions
- `--transition-base` - 250ms - Default transitions
- `--transition-slow` - 350ms - Smooth animations

## Accessibility

All buttons follow WCAG 2.1 Level AA guidelines:

### Touch Targets

- **Minimum size**: 44x44px (48x48px recommended)
- All buttons meet or exceed this requirement
- Icon buttons are 44x44px minimum

### Keyboard Navigation

- All buttons support Tab navigation
- Focus states clearly visible (3px outline)
- Enter/Space keys trigger actions

### Screen Readers

- Use semantic `<button>` elements
- Add `aria-label` for icon-only buttons
- Use `aria-disabled` for disabled states

```jsx
<button aria-label="Close menu" className="icon">
  <svg aria-hidden="true">...</svg>
</button>
```

### Color Contrast

- All button text meets 4.5:1 contrast ratio minimum
- Disabled buttons maintain readable contrast
- Focus indicators have 3:1 contrast

## Best Practices

### DO ✅

- Use primary buttons for main actions (1 per section)
- Use secondary buttons for alternative actions
- Use danger buttons for destructive actions
- Add loading states for async actions
- Disable buttons during processing
- Use appropriate sizes for context
- Include aria-labels for icon buttons

### DON'T ❌

- Use multiple primary buttons in one section
- Style links as buttons (use `.link` variant instead)
- Create inline styles - use the classes provided
- Make buttons smaller than 44x44px
- Use danger buttons for non-destructive actions
- Forget disabled states during loading
- Nest interactive elements inside buttons

## Examples

### Form Buttons

```jsx
<form onSubmit={handleSubmit}>
  <input type="text" />

  <div className="button-group">
    <button type="submit" className="primary" disabled={saving}>
      {saving ? 'Saving...' : 'Save Article'}
    </button>
    <button type="button" className="secondary" onClick={onCancel}>
      Cancel
    </button>
  </div>
</form>
```

### Card Actions

```jsx
<div className="card">
  <h3>Article Title</h3>
  <p>Article content...</p>

  <div className="button-group">
    <button className="primary sm">Edit</button>
    <button className="secondary sm">View</button>
    <button className="danger sm">Delete</button>
  </div>
</div>
```

### Modal Dialog

```jsx
<div className="modal">
  <h2>Delete Article?</h2>
  <p>This action cannot be undone.</p>

  <div className="button-group">
    <button className="danger" onClick={handleDelete}>
      Yes, Delete
    </button>
    <button className="secondary" onClick={closeModal}>
      Cancel
    </button>
  </div>
</div>
```

### Loading State

```jsx
function SaveButton() {
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveArticle();
    } finally {
      setSaving(false);
    }
  };

  return (
    <button
      className={`primary ${saving ? 'loading' : ''}`}
      disabled={saving}
      onClick={handleSave}
    >
      {saving ? 'Saving...' : 'Save Changes'}
    </button>
  );
}
```

### Icon Button with Tooltip

```jsx
<button
  className="icon secondary"
  aria-label="Close dialog"
  title="Close"
  onClick={closeDialog}
>
  <svg width="20" height="20" viewBox="0 0 20 20">
    <path d="M6 6l8 8M14 6l-8 8" stroke="currentColor" strokeWidth="2"/>
  </svg>
</button>
```

## Responsive Behavior

### Desktop (>640px)

- Full button padding
- Standard font sizes
- All variants available

### Mobile (≤640px)

- Reduced padding for compact layout
- Smaller font sizes
- Touch-optimized (48x48px minimum)
- Hamburger button appears

## Migration from Old Styles

If you have existing buttons with old styles, migrate as follows:

### Old Style → New Style

```jsx
/* OLD */
<button style={{ background: 'green', padding: '10px' }}>Save</button>

/* NEW */
<button className="primary">Save</button>
```

```jsx
/* OLD */
<button style={{ background: 'white', border: '1px solid gray' }}>Cancel</button>

/* NEW */
<button className="secondary">Cancel</button>
```

```jsx
/* OLD */
<button style={{ background: 'red' }}>Delete</button>

/* NEW */
<button className="danger">Delete</button>
```

## Testing Checklist

When adding new buttons, verify:

- [ ] Correct variant class applied
- [ ] Appropriate size for context
- [ ] Hover state works smoothly
- [ ] Focus state visible with keyboard
- [ ] Disabled state when appropriate
- [ ] Loading state for async actions
- [ ] Aria-label for icon buttons
- [ ] Touch target minimum 44x44px
- [ ] Works on mobile devices
- [ ] Consistent with design system

## Support

For questions or issues with button styles:

1. Check this guide first
2. Review `Button.css` for implementation details
3. Ensure design tokens are properly defined in `index.css`
4. Test across different screen sizes
5. Verify browser compatibility

## Changelog

### Version 1.0 (Current)

- ✅ Centralized button system in Button.css
- ✅ 6 button variants (primary, secondary, danger, success, ghost, link)
- ✅ 3 sizes (sm, default, lg) + icon variant
- ✅ All states (hover, active, focus, disabled, loading)
- ✅ Button groups (horizontal, attached)
- ✅ Design token integration
- ✅ WCAG AA accessibility compliance
- ✅ Responsive design (mobile-first)
- ✅ Smooth animations and transitions
- ✅ Special buttons (shuffle, hamburger, etc.)
