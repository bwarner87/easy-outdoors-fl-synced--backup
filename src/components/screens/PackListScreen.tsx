import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Plus, Backpack, Printer, Trash, Edit3, Check, X } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

export interface PackItem {
  id: string
  name: string
  category: string
  packed: boolean
  quantity: number
  notes?: string
  essential: boolean
}

export interface PackList {
  id: string
  name: string
  description: string
  activity: string
  createdAt: string
  items: PackItem[]
}

const CATEGORIES = [
  'Clothing',
  'Navigation',
  'Safety',
  'Shelter',
  'Food & Water',
  'Tools',
  'First Aid',
  'Electronics',
  'Personal Care',
  'Other'
]

const ACTIVITIES = [
  'Day Hiking',
  'Backpacking',
  'Camping',
  'Beach Trip',
  'Kayaking',
  'Photography',
  'Birdwatching',
  'Fishing',
  'Trail Running',
  'Other'
]

interface PackListScreenProps {
  onBack: () => void
}

export default function PackListScreen({ onBack }: PackListScreenProps) {
  const [packLists, setPackLists] = useKV<PackList[]>('packLists', [])
  const [selectedList, setSelectedList] = useKV<string | null>('selectedPackList', null)
  const [showNewListDialog, setShowNewListDialog] = useState(false)
  const [showNewItemDialog, setShowNewItemDialog] = useState(false)
  const [editingItem, setEditingItem] = useState<PackItem | null>(null)
  
  // Form states
  const [newListName, setNewListName] = useState('')
  const [newListDescription, setNewListDescription] = useState('')
  const [newListActivity, setNewListActivity] = useState('')
  const [newItemName, setNewItemName] = useState('')
  const [newItemCategory, setNewItemCategory] = useState('')
  const [newItemQuantity, setNewItemQuantity] = useState(1)
  const [newItemNotes, setNewItemNotes] = useState('')
  const [newItemEssential, setNewItemEssential] = useState(false)

  const currentList = packLists.find(list => list.id === selectedList)

  const createNewList = () => {
    if (!newListName.trim() || !newListActivity) return

    const newList: PackList = {
      id: Date.now().toString(),
      name: newListName.trim(),
      description: newListDescription.trim(),
      activity: newListActivity,
      createdAt: new Date().toISOString(),
      items: []
    }

    setPackLists(current => [...current, newList])
    setSelectedList(newList.id)
    setShowNewListDialog(false)
    
    // Reset form
    setNewListName('')
    setNewListDescription('')
    setNewListActivity('')
  }

  const deleteList = (listId: string) => {
    setPackLists(current => current.filter(list => list.id !== listId))
    if (selectedList === listId) {
      setSelectedList(null)
    }
  }

  const addItem = () => {
    if (!currentList || !newItemName.trim() || !newItemCategory) return

    const newItem: PackItem = {
      id: Date.now().toString(),
      name: newItemName.trim(),
      category: newItemCategory,
      packed: false,
      quantity: newItemQuantity,
      notes: newItemNotes.trim() || undefined,
      essential: newItemEssential
    }

    setPackLists(current => 
      current.map(list => 
        list.id === currentList.id 
          ? { ...list, items: [...list.items, newItem] }
          : list
      )
    )

    setShowNewItemDialog(false)
    // Reset form
    setNewItemName('')
    setNewItemCategory('')
    setNewItemQuantity(1)
    setNewItemNotes('')
    setNewItemEssential(false)
  }

  const updateItem = (itemId: string, updates: Partial<PackItem>) => {
    if (!currentList) return

    setPackLists(current => 
      current.map(list => 
        list.id === currentList.id 
          ? { 
              ...list, 
              items: list.items.map(item => 
                item.id === itemId ? { ...item, ...updates } : item
              )
            }
          : list
      )
    )
  }

  const deleteItem = (itemId: string) => {
    if (!currentList) return

    setPackLists(current => 
      current.map(list => 
        list.id === currentList.id 
          ? { ...list, items: list.items.filter(item => item.id !== itemId) }
          : list
      )
    )
  }

  const togglePacked = (itemId: string) => {
    if (!currentList) return

    const item = currentList.items.find(item => item.id === itemId)
    if (item) {
      updateItem(itemId, { packed: !item.packed })
    }
  }

  const getProgress = () => {
    if (!currentList || currentList.items.length === 0) return 0
    const packedItems = currentList.items.filter(item => item.packed).length
    return Math.round((packedItems / currentList.items.length) * 100)
  }

  const getItemsByCategory = () => {
    if (!currentList) return {}
    
    return currentList.items.reduce((acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = []
      }
      acc[item.category].push(item)
      return acc
    }, {} as Record<string, PackItem[]>)
  }

  const printPackList = () => {
    if (!currentList) return

    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    const itemsByCategory = getItemsByCategory()
    const totalItems = currentList.items.length
    const packedItems = currentList.items.filter(item => item.packed).length

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${currentList.name} - Pack List</title>
          <style>
            body {
              font-family: 'Open Sans', sans-serif;
              max-width: 800px;
              margin: 0 auto;
              padding: 20px;
              line-height: 1.6;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
              border-bottom: 2px solid #2d5a3d;
              padding-bottom: 20px;
            }
            .header h1 {
              color: #2d5a3d;
              margin: 0;
              font-size: 28px;
            }
            .header .subtitle {
              color: #666;
              margin-top: 8px;
            }
            .progress {
              background: #f0f0f0;
              border-radius: 10px;
              height: 20px;
              margin: 20px 0;
              overflow: hidden;
            }
            .progress-bar {
              background: #2d5a3d;
              height: 100%;
              transition: width 0.3s ease;
            }
            .category {
              margin: 25px 0;
            }
            .category h3 {
              color: #2d5a3d;
              border-bottom: 1px solid #ddd;
              padding-bottom: 8px;
              margin-bottom: 15px;
            }
            .item {
              display: flex;
              align-items: center;
              padding: 8px 0;
              border-bottom: 1px dotted #eee;
            }
            .item:last-child {
              border-bottom: none;
            }
            .checkbox {
              width: 16px;
              height: 16px;
              border: 2px solid #2d5a3d;
              margin-right: 12px;
              flex-shrink: 0;
            }
            .checkbox.checked {
              background: #2d5a3d;
              position: relative;
            }
            .checkbox.checked::after {
              content: '✓';
              color: white;
              position: absolute;
              top: -3px;
              left: 2px;
              font-size: 12px;
            }
            .item-content {
              flex: 1;
            }
            .item-name {
              font-weight: 600;
              color: #333;
            }
            .item-details {
              font-size: 14px;
              color: #666;
              margin-top: 2px;
            }
            .essential {
              color: #d2691e;
              font-weight: bold;
            }
            .notes {
              margin-top: 15px;
              padding: 15px;
              background: #f9f9f9;
              border-radius: 8px;
            }
            .footer {
              margin-top: 40px;
              text-align: center;
              color: #666;
              font-size: 14px;
              border-top: 1px solid #ddd;
              padding-top: 20px;
            }
            @media print {
              body { margin: 0; padding: 15px; }
              .header { page-break-inside: avoid; }
              .category { page-break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${currentList.name}</h1>
            <div class="subtitle">
              ${currentList.activity} • ${new Date(currentList.createdAt).toLocaleDateString()}
            </div>
            ${currentList.description ? `<p>${currentList.description}</p>` : ''}
          </div>
          
          <div class="progress">
            <div class="progress-bar" style="width: ${getProgress()}%"></div>
          </div>
          <p style="text-align: center; margin: 10px 0;">
            Progress: ${packedItems}/${totalItems} items packed (${getProgress()}%)
          </p>

          ${Object.entries(itemsByCategory).map(([category, items]) => `
            <div class="category">
              <h3>${category} (${items.length} items)</h3>
              ${items.map(item => `
                <div class="item">
                  <div class="checkbox ${item.packed ? 'checked' : ''}"></div>
                  <div class="item-content">
                    <div class="item-name ${item.essential ? 'essential' : ''}">${item.name}</div>
                    <div class="item-details">
                      ${item.quantity > 1 ? `Quantity: ${item.quantity}` : ''}
                      ${item.essential ? ' • Essential' : ''}
                      ${item.notes ? `<br>Notes: ${item.notes}` : ''}
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          `).join('')}

          <div class="footer">
            Generated by Easy Outdoors FL • ${new Date().toLocaleString()}
          </div>
        </body>
      </html>
    `

    printWindow.document.write(printContent)
    printWindow.document.close()
    printWindow.focus()
    printWindow.print()
  }

  // List view
  if (!currentList) {
    return (
      <div className="h-full flex flex-col bg-background">
        <header className="bg-card border-b border-border p-4 flex items-center justify-between flex-shrink-0">
          <Button variant="ghost" size="sm" onClick={onBack} className="text-foreground">
            ← Back
          </Button>
          <h1 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Backpack size={20} />
            Pack Lists
          </h1>
          <div className="w-16" />
        </header>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-md mx-auto space-y-4">
            <Button 
              onClick={() => setShowNewListDialog(true)}
              className="w-full h-12 text-base"
            >
              <Plus size={20} className="mr-2" />
              Create New Pack List
            </Button>

            {packLists.length === 0 ? (
              <Card className="p-8 text-center">
                <CardContent className="space-y-4">
                  <Backpack size={48} className="mx-auto text-muted-foreground" />
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">No Pack Lists Yet</h3>
                    <p className="text-muted-foreground">Create your first pack list to get started organizing your outdoor gear.</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {packLists.map((list) => (
                  <Card key={list.id} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="p-4" onClick={() => setSelectedList(list.id)}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground">{list.name}</h3>
                          <p className="text-sm text-muted-foreground">{list.activity}</p>
                          {list.description && (
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {list.description}
                            </p>
                          )}
                        </div>
                        <div className="ml-4 flex flex-col items-end gap-2">
                          <Badge variant="secondary" className="text-xs">
                            {list.items.length} items
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              deleteList(list.id)
                            }}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash size={16} />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* New List Dialog */}
        <Dialog open={showNewListDialog} onOpenChange={setShowNewListDialog}>
          <DialogContent className="max-w-md mx-auto">
            <DialogHeader>
              <DialogTitle>Create New Pack List</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground">List Name</label>
                <Input
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  placeholder="e.g., Weekend Camping Trip"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Activity</label>
                <Select value={newListActivity} onValueChange={setNewListActivity}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select activity type" />
                  </SelectTrigger>
                  <SelectContent>
                    {ACTIVITIES.map((activity) => (
                      <SelectItem key={activity} value={activity}>
                        {activity}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Description (optional)</label>
                <Textarea
                  value={newListDescription}
                  onChange={(e) => setNewListDescription(e.target.value)}
                  placeholder="Add details about this trip or activity..."
                  className="mt-1"
                  rows={3}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" onClick={() => setShowNewListDialog(false)} className="flex-1">
                  Cancel
                </Button>
                <Button 
                  onClick={createNewList}
                  disabled={!newListName.trim() || !newListActivity}
                  className="flex-1"
                >
                  Create List
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  // Pack list detail view
  const itemsByCategory = getItemsByCategory()
  const totalItems = currentList.items.length
  const packedItems = currentList.items.filter(item => item.packed).length

  return (
    <div className="h-full flex flex-col bg-background">
      <header className="bg-card border-b border-border p-4 flex-shrink-0">
        <div className="flex items-center justify-between mb-3">
          <Button variant="ghost" size="sm" onClick={() => setSelectedList(null)} className="text-foreground">
            ← Back
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={printPackList}>
              <Printer size={16} className="mr-2" />
              Print
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShowNewItemDialog(true)}>
              <Plus size={16} />
            </Button>
          </div>
        </div>
        
        <div>
          <h1 className="text-lg font-semibold text-foreground">{currentList.name}</h1>
          <p className="text-sm text-muted-foreground">{currentList.activity}</p>
          {currentList.description && (
            <p className="text-sm text-muted-foreground mt-1">{currentList.description}</p>
          )}
        </div>
        
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
            <span>{packedItems}/{totalItems} items packed</span>
            <span>{getProgress()}%</span>
          </div>
          <Progress value={getProgress()} className="h-2" />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-md mx-auto space-y-6">
          {totalItems === 0 ? (
            <Card className="p-8 text-center">
              <CardContent className="space-y-4">
                <Backpack size={48} className="mx-auto text-muted-foreground" />
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Empty Pack List</h3>
                  <p className="text-muted-foreground">Add items to your pack list to get started.</p>
                </div>
                <Button onClick={() => setShowNewItemDialog(true)}>
                  <Plus size={16} className="mr-2" />
                  Add First Item
                </Button>
              </CardContent>
            </Card>
          ) : (
            Object.entries(itemsByCategory).map(([category, items]) => (
              <div key={category}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                    {category}
                  </h3>
                  <Badge variant="secondary" className="text-xs">
                    {items.filter(item => item.packed).length}/{items.length}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  {items.map((item) => (
                    <Card key={item.id} className={cn(
                      "transition-all duration-200",
                      item.packed && "opacity-60 bg-muted/50"
                    )}>
                      <CardContent className="p-3">
                        <div className="flex items-start gap-3">
                          <Checkbox
                            checked={item.packed}
                            onCheckedChange={() => togglePacked(item.id)}
                            className="mt-0.5"
                          />
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4 className={cn(
                                  "font-medium text-sm",
                                  item.essential && "text-accent font-semibold",
                                  item.packed && "line-through"
                                )}>
                                  {item.name}
                                  {item.essential && (
                                    <Badge variant="secondary" className="ml-2 text-xs bg-accent/10 text-accent">
                                      Essential
                                    </Badge>
                                  )}
                                </h4>
                                
                                <div className="text-xs text-muted-foreground mt-1 space-y-1">
                                  {item.quantity > 1 && (
                                    <div>Quantity: {item.quantity}</div>
                                  )}
                                  {item.notes && (
                                    <div className="italic">Notes: {item.notes}</div>
                                  )}
                                </div>
                              </div>
                              
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => deleteItem(item.id)}
                                className="text-destructive hover:text-destructive h-6 w-6 p-0"
                              >
                                <Trash size={14} />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                {category !== Object.keys(itemsByCategory)[Object.keys(itemsByCategory).length - 1] && (
                  <Separator className="mt-4" />
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* New Item Dialog */}
      <Dialog open={showNewItemDialog} onOpenChange={setShowNewItemDialog}>
        <DialogContent className="max-w-md mx-auto">
          <DialogHeader>
            <DialogTitle>Add New Item</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground">Item Name</label>
              <Input
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="e.g., Water Bottles, Tent, Sunscreen"
                className="mt-1"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium text-foreground">Category</label>
              <Select value={newItemCategory} onValueChange={setNewItemCategory}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium text-foreground">Quantity</label>
              <Input
                type="number"
                min="1"
                value={newItemQuantity}
                onChange={(e) => setNewItemQuantity(parseInt(e.target.value) || 1)}
                className="mt-1"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium text-foreground">Notes (optional)</label>
              <Textarea
                value={newItemNotes}
                onChange={(e) => setNewItemNotes(e.target.value)}
                placeholder="Size, brand, special instructions..."
                className="mt-1"
                rows={2}
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="essential"
                checked={newItemEssential}
                onCheckedChange={(checked) => setNewItemEssential(checked as boolean)}
              />
              <label htmlFor="essential" className="text-sm font-medium text-foreground">
                Mark as essential item
              </label>
            </div>
            
            <div className="flex gap-2 pt-2">
              <Button variant="outline" onClick={() => setShowNewItemDialog(false)} className="flex-1">
                Cancel
              </Button>
              <Button 
                onClick={addItem}
                disabled={!newItemName.trim() || !newItemCategory}
                className="flex-1"
              >
                Add Item
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}