# Filter Testing Guide

## How to Test Favorites and Rating Filters

The favorites and rating filters have been implemented and can be tested as follows:

### Testing Favorites Filter

1. **Set up test data**: Go to the Search screen
2. **Add favorites**: Click the "🔍 Search 'Springs' + Add Test Favorites" button
   - This will search for springs and automatically favorite Ichetucknee Springs State Park and the Blue Hole POI
3. **Apply favorites filter**: 
   - Click the filter button and enable the "Favorites" toggle
   - OR click the "❤️ Apply Favorites Filter" test button
4. **Verify results**: Only favorited places and POIs should appear in the results
   - You should see debug info showing how many favorites you have
   - Results should be filtered to show only favorited items

### Testing Rating Filter

1. **Search for content**: Search for "Springs" to get results with various ratings
2. **Apply rating filter**: 
   - Go to Filters screen and set minimum rating (e.g., 4.5 stars)
   - OR click the "⭐ Apply 4.5+ Star Rating Filter" test button
3. **Verify results**: Only places and POIs with ratings >= the minimum should appear
   - You should see debug info showing the minimum rating applied
   - Results should be filtered to show only highly-rated items

### Test Data Reference

**Sample Places with Ratings:**
- Ichetucknee Springs State Park: 4.8 stars
- Paynes Prairie Preserve State Park: 4.6 stars
- Devil's Den: 4.5 stars
- Blue Spring State Park: 4.9 stars
- Rainbow Springs State Park: 4.7 stars

**Sample POIs with Ratings:**
- Blue Hole Spring: 4.9 stars
- Ichetucknee Headspring: 4.8 stars
- Prairie Observation Tower: 4.6 stars
- Devil's Den Cave: 4.8 stars
- Blue Spring Run: 4.9 stars

### Filter Logic Verification

The filters work as follows:

1. **Favorites Filter**: When enabled, only shows items that are in the user's favorites list
2. **Rating Filter**: Shows only items that meet or exceed the minimum rating threshold
3. **Combined Filters**: When both are applied, items must be BOTH favorited AND meet the rating criteria
4. **POI-Place Relationship**: 
   - POIs are filtered independently of their parent places
   - A favorited place doesn't automatically include all its POIs unless they're also favorited
   - A highly-rated place doesn't automatically include lower-rated POIs within it

### Debug Information

When filters are active, you'll see a blue debug info box showing:
- Number of favorited places and POIs
- Minimum rating threshold (if set)
- Total number of results matching the criteria

This helps verify that the filters are working correctly.