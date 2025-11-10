# MindMap Elite - Testing Guide

## 🧪 Manual Testing Instructions

### Prerequisites
- Backend server running on http://localhost:3001
- Frontend server running on http://localhost:5173
- Modern web browser (Chrome, Firefox, Safari, Edge)

### 1. Basic Functionality Test

#### Create Mind Map
1. Navigate to http://localhost:5173
2. Click "Create New Mind Map" button
3. Verify you're redirected to the editor page
4. Verify the root node is visible and selected

#### Node Editing
1. Click on the root node to select it
2. In the sidebar, click on the node label to edit it
3. Type "My Central Topic" and click "Save"
4. Verify the label updates on both the canvas and in the sidebar

#### Add Child Nodes
1. With the root node selected, click "Add Node" button
2. Verify a new child node appears and is automatically selected
3. Edit the child node label to "First Child"
4. Add another child node named "Second Child"

#### Node Customization
1. Select "First Child" node
2. Change priority to "High" (red button with ↑)
3. Change color to green (#50C878)
4. Add notes: "This is an important task"
5. Add tags: type "urgent" and press Enter, then "important" and press Enter
6. Verify all changes are saved (no error messages)

#### Node Operations
1. Select "Second Child" node
2. Press Delete key or click the Delete button
3. Confirm deletion in the dialog
4. Verify the node is removed from the canvas

#### Keyboard Shortcuts
1. Select any node
2. Press Tab key - should add a child node
3. Press Delete key - should delete the selected node
4. Press Ctrl+S - should save the mind map

### 2. Advanced Features Test

#### Gallery View
1. Navigate back to homepage
2. Click "Gallery" in navigation
3. Verify your mind map appears in the gallery
4. Test search functionality
5. Test sorting options (Recent, Title, Size)

#### Export/Import
1. From homepage, click Export button on your mind map
2. Verify JSON file downloads
3. (Optional) Test import functionality

#### Statistics
1. In editor, check if statistics are displayed correctly
2. Verify node count, depth, and priority distribution

### 3. Error Handling Test

#### Network Errors
1. Try operations while backend is stopped
2. Verify error messages appear
3. Restart backend and verify functionality resumes

#### Invalid Operations
1. Try to delete root node (should be prevented)
2. Try to save empty labels (should be prevented)
3. Try duplicate tags (should be handled gracefully)

### 4. Responsive Design Test

#### Mobile View
1. Resize browser to mobile width (< 768px)
2. Verify layout adapts correctly
3. Test touch interactions if on mobile device

#### Tablet View
1. Resize browser to tablet width (768px - 1024px)
2. Verify sidebar adjusts correctly

### 5. Performance Test

#### Large Mind Maps
1. Create a mind map with 20+ nodes
2. Verify performance remains acceptable
3. Test zoom and pan functionality

### 6. Browser Compatibility

#### Test in Multiple Browsers
- Chrome/Chromium
- Firefox
- Safari (if available)
- Edge (if available)

## 🐛 Common Issues & Solutions

### Issue: Can't edit node labels
**Solution**: Ensure you click directly on the label text in the sidebar, not the node on the canvas

### Issue: Changes not saving
**Solution**: Check browser console for errors, ensure backend is running

### Issue: Keyboard shortcuts not working
**Solution**: Make sure the browser window is focused and not in an input field

### Issue: Nodes not appearing on canvas
**Solution**: Try refreshing the page, check browser console for JavaScript errors

## ✅ Expected Behavior

- All CRUD operations work seamlessly
- Real-time updates between canvas and sidebar
- Error messages are clear and helpful
- Keyboard shortcuts work as documented
- Responsive design works on all screen sizes
- No JavaScript errors in browser console

## 📊 Test Results Template

```
Test Date: ____________
Browser: ______________
Tester: _______________

Basic Functionality:
□ Create mind map
□ Edit node labels
□ Add child nodes
□ Customize nodes (color, priority, notes, tags)
□ Delete nodes
□ Keyboard shortcuts

Advanced Features:
□ Gallery view
□ Export functionality
□ Statistics display

Error Handling:
□ Network error handling
□ Invalid operation prevention

Responsive Design:
□ Mobile layout
□ Tablet layout

Performance:
□ Large mind map handling

Browser Compatibility:
□ Chrome
□ Firefox
□ Safari
□ Edge

Issues Found:
1. ____________________
2. ____________________
3. ____________________

Overall Status: PASS / FAIL
```