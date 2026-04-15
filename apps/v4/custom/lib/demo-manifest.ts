export type DemoMode = 'wrapper' | 'generated' | 'upstream'

export type GeneratedDemoRecipe
  = | 'accordion'
    | 'alert'
    | 'avatar'
    | 'button'
    | 'button-showcase'
    | 'button-size'
    | 'calendar'
    | 'card'
    | 'collapsible'
    | 'command'
    | 'dialog'
    | 'dropdown-menu'
    | 'popover'
    | 'progress'
    | 'separator'
    | 'sheet'
    | 'skeleton'
    | 'spinner'
    | 'switch'
    | 'table'
    | 'tabs'
    | 'tooltip'

export interface WrapperDemoManifestEntry {
  name: string
  mode: 'wrapper'
}

export interface GeneratedDemoManifestEntry {
  name: string
  mode: 'generated'
  recipe: GeneratedDemoRecipe
  options?: Record<string, string | number | boolean>
}

export interface UpstreamDemoManifestEntry {
  name: string
  mode: 'upstream'
  reason?: string
  requiresLocalWrapper?: boolean
}

export type DemoManifestEntry
  = | WrapperDemoManifestEntry
    | GeneratedDemoManifestEntry
    | UpstreamDemoManifestEntry

function wrapper(name: string): WrapperDemoManifestEntry {
  return {
    name,
    mode: 'wrapper',
  }
}

function generated(name: string, recipe: GeneratedDemoRecipe, options?: Record<string, string | number | boolean>): GeneratedDemoManifestEntry {
  return {
    name,
    mode: 'generated',
    recipe,
    options,
  }
}

function upstream(name: string, reason = 'no-truthful-ui-kit-equivalent-yet', options?: Pick<UpstreamDemoManifestEntry, 'requiresLocalWrapper'>): UpstreamDemoManifestEntry {
  return {
    name,
    mode: 'upstream',
    reason,
    ...options,
  }
}

export const wrapperDemoEntries = [
  wrapper('BadgeDemo'),
  wrapper('BreadcrumbDemo'),
  wrapper('ButtonGroupDemo'),
  wrapper('CarouselDemo'),
  wrapper('NavigationMenuDemo'),
  wrapper('StepperDemo'),
] satisfies WrapperDemoManifestEntry[]

export const generatedDemoEntries = [
  generated('AccordionDemo', 'accordion'),
  generated('AlertDemo', 'alert'),
  generated('AvatarDemo', 'avatar'),
  generated('ButtonDefault', 'button', { label: 'Default' }),
  generated('ButtonDemo', 'button-showcase'),
  generated('ButtonDestructive', 'button', { color: 'red', label: 'Delete' }),
  generated('ButtonGhost', 'button', { label: 'Ghost', variant: 'tetriary' }),
  generated('ButtonIcon', 'button', { ariaLabel: 'Submit', icon: '↑', iconOnly: true, label: 'Submit', variant: 'outlined' }),
  generated('ButtonLink', 'button', { label: 'Read docs', variant: 'link' }),
  generated('ButtonLoading', 'button', { label: 'Saving', loading: true }),
  generated('ButtonOutline', 'button', { label: 'Outline', variant: 'outlined' }),
  generated('ButtonRounded', 'button', { label: 'Rounded', pill: true }),
  generated('ButtonSecondary', 'button', { color: 'secondary', label: 'Secondary' }),
  generated('ButtonSize', 'button-size'),
  generated('ButtonWithIcon', 'button', { icon: '+', label: 'New project' }),
  generated('CalendarDemo', 'calendar'),
  generated('CardDemo', 'card'),
  generated('CollapsibleDemo', 'collapsible'),
  generated('CommandDemo', 'command'),
  generated('DialogDemo', 'dialog'),
  generated('DropdownMenuDemo', 'dropdown-menu'),
  generated('PopoverDemo', 'popover'),
  generated('ProgressDemo', 'progress', { value: 68 }),
  generated('SeparatorDemo', 'separator'),
  generated('SheetDemo', 'sheet'),
  generated('SkeletonDemo', 'skeleton'),
  generated('SpinnerBadgeDemo', 'spinner', { preset: 'badge' }),
  generated('SpinnerButtonDemo', 'spinner', { preset: 'button' }),
  generated('SpinnerColorDemo', 'spinner', { preset: 'color' }),
  generated('SpinnerCustomDemo', 'spinner', { preset: 'custom' }),
  generated('SpinnerDemo', 'spinner', { preset: 'basic' }),
  generated('SpinnerEmptyDemo', 'spinner', { preset: 'empty' }),
  generated('SpinnerInputGroupDemo', 'spinner', { preset: 'input-group' }),
  generated('SpinnerItemDemo', 'spinner', { preset: 'item' }),
  generated('SpinnerSizeDemo', 'spinner', { preset: 'size' }),
  generated('SwitchDemo', 'switch'),
  generated('TableDemo', 'table'),
  generated('TabsDemo', 'tabs'),
  generated('TooltipDemo', 'tooltip'),
] satisfies GeneratedDemoManifestEntry[]

export const upstreamDemoEntries = [
  upstream('AlertDialogDemo'),
  upstream('AspectRatioDemo'),
  upstream('BreadcrumbCollapsedDemo'),
  upstream('BreadcrumbCustomSeparatorDemo'),
  upstream('BreadcrumbDropdownDemo'),
  upstream('BreadcrumbLinkDemo'),
  upstream('BreadcrumbResponsiveDemo'),
  upstream('ButtonGroupInputGroupDemo'),
  upstream('ButtonGroupNestedDemo'),
  upstream('ButtonGroupOrientationDemo'),
  upstream('ButtonGroupSeparatorDemo'),
  upstream('ButtonGroupSizeDemo'),
  upstream('ButtonGroupSplitDemo'),
  upstream('ButtonGroupWithDropdownMenuDemo'),
  upstream('ButtonGroupWithInputDemo'),
  upstream('ButtonGroupWithPopoverDemo'),
  upstream('ButtonGroupWithSelectDemo'),
  upstream('CalendarCustomCellSize'),
  upstream('CalendarDateAndTimePicker'),
  upstream('CalendarDateBirth'),
  upstream('CalendarNaturalLanguagePicker'),
  upstream('CalendarPersianDemo'),
  upstream('CalendarRangeDemo'),
  upstream('CalendarSystems'),
  upstream('CalendarYearAndMonthSelector'),
  upstream('CarouselApi'),
  upstream('CarouselOrientation'),
  upstream('CarouselPlugin'),
  upstream('CarouselSize'),
  upstream('CarouselSpacing'),
  upstream('ChartBarInteractive', 'chart-preview', { requiresLocalWrapper: false }),
  upstream('CheckboxDemo'),
  upstream('ComboboxDemo'),
  upstream('ContextMenuDemo'),
  upstream('DataTableDemo'),
  upstream('DatePickerDemo'),
  upstream('DialogCloseButton'),
  upstream('DialogForm'),
  upstream('DialogResponsive'),
  upstream('DrawerDemo'),
  upstream('EmptyAvatarDemo'),
  upstream('EmptyAvatarGroupDemo'),
  upstream('EmptyBackgroundDemo'),
  upstream('EmptyDemo'),
  upstream('EmptyInputGroupDemo'),
  upstream('EmptyOutlineDemo'),
  upstream('FieldCheckboxDemo'),
  upstream('FieldChoiceCardDemo'),
  upstream('FieldDemo'),
  upstream('FieldFieldsetDemo'),
  upstream('FieldGroupDemo'),
  upstream('FieldInputDemo'),
  upstream('FieldRadioDemo'),
  upstream('FieldResponsiveDemo'),
  upstream('FieldSelectDemo'),
  upstream('FieldSliderDemo'),
  upstream('FieldSwitchDemo'),
  upstream('FieldTextareaDemo'),
  upstream('HoverCardDemo'),
  upstream('InputDemo'),
  upstream('InputDisabled'),
  upstream('InputFile'),
  upstream('InputFormAutoAnimate'),
  upstream('InputGroupDemo'),
  upstream('InputGroupWithButton'),
  upstream('InputGroupWithButtonGroup'),
  upstream('InputGroupWithCustomInput'),
  upstream('InputGroupWithDropdown'),
  upstream('InputGroupWithIcon'),
  upstream('InputGroupWithLabel'),
  upstream('InputGroupWithSpinner'),
  upstream('InputGroupWithText'),
  upstream('InputGroupWithTextarea'),
  upstream('InputGroupWithTooltip'),
  upstream('InputOTPControlledDemo'),
  upstream('InputOTPDemo'),
  upstream('InputOTPFormDemo'),
  upstream('InputOTPPatternDemo'),
  upstream('InputOTPSeparatorDemo'),
  upstream('InputWithButton'),
  upstream('InputWithLabel'),
  upstream('ItemAvatarDemo'),
  upstream('ItemDemo'),
  upstream('ItemDropdownDemo'),
  upstream('ItemGroupDemo'),
  upstream('ItemHeaderDemo'),
  upstream('ItemIconDemo'),
  upstream('ItemImageDemo'),
  upstream('ItemLinkDemo'),
  upstream('ItemSizeDemo'),
  upstream('ItemVariantDemo'),
  upstream('KbdDemo'),
  upstream('KbdGroupDemo'),
  upstream('KbdWithButton'),
  upstream('KbdWithInputGroup'),
  upstream('KbdWithTooltip'),
  upstream('LabelDemo'),
  upstream('MenubarDemo'),
  upstream('NativeSelectDemo'),
  upstream('NativeSelectDisabledDemo'),
  upstream('NativeSelectFormDemo'),
  upstream('NativeSelectGroupsDemo'),
  upstream('NativeSelectInputGroupDemo'),
  upstream('NativeSelectInvalidDemo'),
  upstream('NumberFieldCurrencyDemo'),
  upstream('NumberFieldDecimalDemo'),
  upstream('NumberFieldDemo'),
  upstream('NumberFieldDisabledDemo'),
  upstream('NumberFieldFormDemo'),
  upstream('NumberFieldPercentageDemo'),
  upstream('PaginationDemo'),
  upstream('RadioGroupDemo'),
  upstream('ResizableDemo'),
  upstream('ScrollAreaDemo'),
  upstream('SelectDemo'),
  upstream('SelectMultipleDemo'),
  upstream('SelectScrollable'),
  upstream('SliderDemo'),
  upstream('SonnerDemo'),
  upstream('SonnerTypesDemo'),
  upstream('SonnerWithDialogDemo'),
  upstream('StepperForm'),
  upstream('StepperHorizental'),
  upstream('StepperVertical'),
  upstream('TagsInputDemo'),
  upstream('TagsInputWithListbox'),
  upstream('TextareaDemo'),
  upstream('ToggleDemo'),
  upstream('ToggleDisabledDemo'),
  upstream('ToggleGroupDefaultDemo'),
  upstream('ToggleGroupDemo'),
  upstream('ToggleGroupDisabledDemo'),
  upstream('ToggleGroupLargeDemo'),
  upstream('ToggleGroupSingleDemo'),
  upstream('ToggleGroupSmallDemo'),
  upstream('ToggleLargeDemo'),
  upstream('ToggleOutlineDemo'),
  upstream('ToggleSmallDemo'),
  upstream('ToggleTextDemo'),
  upstream('TypographyBlockquote'),
  upstream('TypographyDemo'),
  upstream('TypographyH1'),
  upstream('TypographyH2'),
  upstream('TypographyH3'),
  upstream('TypographyH4'),
  upstream('TypographyInlineCode'),
  upstream('TypographyLarge'),
  upstream('TypographyLead'),
  upstream('TypographyList'),
  upstream('TypographyMuted'),
  upstream('TypographyP'),
  upstream('TypographySmall'),
  upstream('TypographyTable'),
  upstream('sidebar-07', 'block-preview', { requiresLocalWrapper: false }),
] satisfies UpstreamDemoManifestEntry[]

export const demoManifest = [
  ...wrapperDemoEntries,
  ...generatedDemoEntries,
  ...upstreamDemoEntries,
] satisfies DemoManifestEntry[]

export const demoManifestByName = new Map(
  demoManifest.map(entry => [entry.name, entry] as const),
)

export const demoManifestNames = demoManifest.map(entry => entry.name)
