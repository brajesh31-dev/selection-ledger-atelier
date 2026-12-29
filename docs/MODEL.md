# Selection scope model

A 12-bit mask indexes stable swatch IDs 0–11. IDs3,7,11 are disabled; all other bits are eligible. The validity check accepts only integers in [0,4096) with disabled bits clear. Family and temperature filters return visible records including disabled records; scope converts the visible enabled records to a mask, optionally intersecting a given family.

Selection count and summary are derived from mask intersect scope. A checked checkbox requires nonempty scope with exact full selection; mixed requires nonzero count below total. Empty scope is unchecked and disabled. Update turns the scope on using bitwise union, or off using exclusion, retaining all other bits. The independently constructed oracle uses ID lists and arithmetic rather than bitwise implementation. History only records actual mask changes; filters are independent.

The SVG coordinates x=9+68(i mod4), y=8+63 floor(i/4), each 58×51. Selected stroke width4, unselected1; disabled slash. All twelve records remain represented regardless of filter.
