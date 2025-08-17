import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { 
  Backpack, 
  Plus, 
  Check, 
  Copy,
  Trash,
  Package,
  X
} from '@phosphor-icons/react'

interface GearItem {
  id: string
  name: string
  category: string
  notes?: string
  packed: boolean
  custom?: boolean
}

interface GearList {
  id: string
  name: string
  activity: string
  items: GearItem[]
  isTemplate?: boolean
}

export default function GearScreen() {
  const [gearLists, setGearLists] = useKV('gearLists', [
    {
      id: '1',
      name: 'Day Hike Essentials',
      activity: 'hiking',
      isTemplate: true,
      items: [
        { id: '1', name: 'Water bottle', category: 'hydration', packed: true },
        { id: '2', name: 'Trail snacks', category: 'food', packed: true },
        { id: '3', name: 'First aid kit', category: 'safety', packed: false },
        { id: '4', name: 'Sun hat', category: 'clothing', packed: false },
        { id: '5', name: 'Sunscreen', category: 'safety', packed: true },
      ]
    }
  ])
  const [gearItems, setGearItems] = useKV('gearItems', [
    { id: '1', name: 'Hiking boots', category: 'footwear' },
    { id: '2', name: 'Daypack', category: 'bags' },
    { id: '3', name: 'Camera', category: 'electronics' },
  ])
  const [activeTab, setActiveTab] = useState('lists')
  const [selectedList, setSelectedList] = useState<string | null>(null)
  const [newItemName, setNewItemName] = useState('')
  const [showAddGearForm, setShowAddGearForm] = useState(false)
  const [showCreateListForm, setShowCreateListForm] = useState(false)
  const [newGearName, setNewGearName] = useState('')
  const [newGearCategory, setNewGearCategory] = useState('')
  const [newGearNotes, setNewGearNotes] = useState('')
  const [newListName, setNewListName] = useState('')
  const [newListActivity, setNewListActivity] = useState('')

  const selectedGearList = gearLists.find(list => list.id === selectedList)
  const packedItems = selectedGearList?.items.filter(item => item.packed).length || 0
  const totalItems = selectedGearList?.items.length || 0
  const packedPercentage = totalItems > 0 ? (packedItems / totalItems) * 100 : 0

  const toggleItem = (listId: string, itemId: string) => {
    setGearLists(prev => prev.map(list => 
      list.id === listId 
        ? {
            ...list,
            items: list.items.map(item => 
              item.id === itemId ? { ...item, packed: !item.packed } : item
            )
          }
        : list
    ))
  }

  const addCustomItem = (listId: string) => {
    if (!newItemName.trim()) return
    
    const newItem: GearItem = {
      id: Date.now().toString(),
      name: newItemName,
      category: 'custom',
      packed: false,
      custom: true
    }

    setGearLists(prev => prev.map(list => 
      list.id === listId 
        ? { ...list, items: [...list.items, newItem] }
        : list
    ))
    setNewItemName('')
  }

  const addGearItem = () => {
    if (!newGearName.trim() || !newGearCategory) return
    
    const newItem = {
      id: Date.now().toString(),
      name: newGearName,
      category: newGearCategory,
      notes: newGearNotes
    }

    setGearItems(prev => [...prev, newItem])
    setNewGearName('')
    setNewGearCategory('')
    setNewGearNotes('')
    setShowAddGearForm(false)
  }

  const deleteGearItem = (itemId: string) => {
    setGearItems(prev => prev.filter(item => item.id !== itemId))
  }

  const deletePackList = (listId: string) => {
    setGearLists(prev => prev.filter(list => list.id !== listId))
  }

  const confirmDeletePackList = (listId: string) => {
    deletePackList(listId)
  }

  const createNewList = () => {
    if (!newListName.trim() || !newListActivity) return
    
    const newList: GearList = {
      id: Date.now().toString(),
      name: newListName,
      activity: newListActivity,
      items: [],
      isTemplate: false
    }

    setGearLists(prev => [...prev, newList])
    setNewListName('')
    setNewListActivity('')
    setShowCreateListForm(false)
  }

  const createFromTemplate = (template: { name: string; activity: string; items: string[] }) => {
    const templateItems: GearItem[] = template.items.map((itemName, index) => ({
      id: `${Date.now()}-${index}`,
      name: itemName,
      category: getCategoryForItem(itemName),
      packed: false
    }))

    const newList: GearList = {
      id: Date.now().toString(),
      name: template.name,
      activity: template.activity,
      items: templateItems,
      isTemplate: false
    }

    setGearLists(prev => [...prev, newList])
  }

  const getCategoryForItem = (itemName: string): string => {
    const itemMap: Record<string, string> = {
      'Water bottle': 'hydration',
      'Trail snacks': 'food',
      'First aid kit': 'safety',
      'Sun hat': 'clothing',
      'Sunscreen': 'safety',
      'Hiking boots': 'footwear',
      'Map & compass': 'tools',
      'Headlamp': 'electronics',
      'Paddle': 'tools',
      'PFD/Life jacket': 'safety',
      'Dry bag': 'bags',
      'Cooler': 'food',
      'Tent': 'shelter',
      'Sleeping bag': 'shelter',
      'Camp stove': 'tools',
      'Cookware': 'tools',
      'Lantern': 'electronics'
    }
    return itemMap[itemName] || 'other'
  }

  if (selectedList && selectedGearList) {
    return (
      <div className="p-2">
        {/* Header */}
        <div className="flex items-center gap-2 mb-3">
          <Button variant="ghost" size="icon" onClick={() => setSelectedList(null)} className="h-8 w-8">
            ←
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-base font-semibold">{selectedGearList.name}</h2>
              {selectedGearList.isTemplate && (
                <Badge variant="secondary" className="text-xs h-4">Template</Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground capitalize">
              {selectedGearList.activity} • {packedItems}/{totalItems} packed
            </p>
          </div>
          {!selectedGearList.isTemplate && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash size={16} />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Pack List</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{selectedGearList.name}"? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      confirmDeletePackList(selectedList)
                      setSelectedList(null)
                    }}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>

        {/* Progress */}
        <Card className="mb-4">
          <CardContent className="p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Packing Progress</span>
              <span className="text-sm text-muted-foreground">{Math.round(packedPercentage)}%</span>
            </div>
            <Progress value={packedPercentage} className="h-2" />
          </CardContent>
        </Card>

        {/* Gear Items */}
        <div className="space-y-2 mb-4">
          {selectedGearList.items.map((item) => (
            <Card key={item.id} className={`cursor-pointer transition-colors ${
              item.packed ? 'bg-primary/5 border-primary/20' : ''
            }`}>
              <CardContent className="p-3">
                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    className={`h-6 w-6 rounded-full border ${
                      item.packed 
                        ? 'bg-primary border-primary text-primary-foreground' 
                        : 'border-muted-foreground'
                    }`}
                    onClick={() => toggleItem(selectedList, item.id)}
                  >
                    {item.packed && <Check size={12} />}
                  </Button>
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${
                      item.packed ? 'line-through text-muted-foreground' : ''
                    }`}>
                      {item.name}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {item.category}
                    </p>
                  </div>
                  {item.custom && (
                    <Badge variant="outline" className="text-xs">Custom</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Add Custom Item */}
        <Card>
          <CardContent className="p-3">
            <div className="flex gap-2">
              <Input
                placeholder="Add custom item..."
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addCustomItem(selectedList)}
              />
              <Button size="icon" onClick={() => addCustomItem(selectedList)}>
                <Plus size={16} />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-1">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 mb-2">
          <TabsTrigger value="lists" className="text-sm">Pack Lists</TabsTrigger>
          <TabsTrigger value="gear" className="text-sm">My Gear</TabsTrigger>
        </TabsList>

        <TabsContent value="lists" className="space-y-2">
          {/* Create New List Form */}
          {showCreateListForm ? (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-base">Create New Pack List</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowCreateListForm(false)} className="h-6 w-6">
                  <X size={16} />
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <label className="text-xs font-medium mb-1 block">List Name</label>
                  <Input
                    placeholder="Enter pack list name..."
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Activity Type</label>
                  <Select value={newListActivity} onValueChange={setNewListActivity}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select activity type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hiking">Hiking</SelectItem>
                      <SelectItem value="paddling">Paddling</SelectItem>
                      <SelectItem value="camping">Camping</SelectItem>
                      <SelectItem value="biking">Biking</SelectItem>
                      <SelectItem value="photography">Photography</SelectItem>
                      <SelectItem value="fishing">Fishing</SelectItem>
                      <SelectItem value="birdwatching">Bird Watching</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button onClick={createNewList} className="flex-1">
                    <Plus size={16} className="mr-2" />
                    Create List
                  </Button>
                  <Button variant="outline" onClick={() => setShowCreateListForm(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            /* Create New List Button */
            <Button className="w-full h-16 border-dashed border-2" variant="outline" onClick={() => setShowCreateListForm(true)}>
              <Plus size={20} className="mr-2" />
              Create New Pack List
            </Button>
          )}

          {/* Existing Lists */}
          {gearLists.map((list) => {
            const packed = list.items.filter(item => item.packed).length
            const total = list.items.length
            const percentage = total > 0 ? (packed / total) * 100 : 0

            return (
              <Card key={list.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center cursor-pointer"
                      onClick={() => setSelectedList(list.id)}
                    >
                      <Backpack size={24} className="text-primary" />
                    </div>
                    <div 
                      className="flex-1 cursor-pointer"
                      onClick={() => setSelectedList(list.id)}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{list.name}</h3>
                        {list.isTemplate && (
                          <Badge variant="secondary" className="text-xs">Template</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground capitalize mb-2">
                        {list.activity} • {packed}/{total} packed
                      </p>
                      <Progress value={percentage} className="h-1" />
                    </div>
                    {!list.isTemplate && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => e.stopPropagation()}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash size={16} />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Pack List</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{list.name}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => confirmDeletePackList(list.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}

          {/* Templates */}
          <section>
            <h3 className="font-semibold mb-2">Quick Start Templates</h3>
            <div className="space-y-2">
              {[
                { 
                  name: 'Day Hike', 
                  activity: 'hiking', 
                  items: ['Water bottle', 'Trail snacks', 'First aid kit', 'Sun hat', 'Sunscreen', 'Map & compass', 'Headlamp', 'Hiking boots'] 
                },
                { 
                  name: 'Paddle Trip', 
                  activity: 'paddling', 
                  items: ['Water bottle', 'Snacks', 'Paddle', 'PFD/Life jacket', 'Dry bag', 'Sunscreen', 'Sun hat', 'First aid kit', 'Map', 'Cooler', 'Towel', 'Change of clothes'] 
                },
                { 
                  name: 'Overnight Camp', 
                  activity: 'camping', 
                  items: ['Tent', 'Sleeping bag', 'Camp stove', 'Cookware', 'Water bottle', 'Food', 'First aid kit', 'Headlamp', 'Lantern', 'Matches', 'Map & compass', 'Sunscreen', 'Insect repellent', 'Toiletries', 'Trash bags'] 
                }
              ].map((template) => (
                <Card key={template.name} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{template.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {template.items.length} essential items
                        </p>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => createFromTemplate(template)}>
                        <Copy size={16} className="mr-1" />
                        Use
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        </TabsContent>

        <TabsContent value="gear" className="space-y-2">
          {/* Add New Gear Form */}
          {showAddGearForm ? (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg">Add New Gear Item</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowAddGearForm(false)}>
                  <X size={20} />
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <label className="text-sm font-medium mb-2 block">Item Name</label>
                  <Input
                    placeholder="Enter gear item name..."
                    value={newGearName}
                    onChange={(e) => setNewGearName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Category</label>
                  <Select value={newGearCategory} onValueChange={setNewGearCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="clothing">Clothing</SelectItem>
                      <SelectItem value="footwear">Footwear</SelectItem>
                      <SelectItem value="bags">Bags</SelectItem>
                      <SelectItem value="electronics">Electronics</SelectItem>
                      <SelectItem value="safety">Safety</SelectItem>
                      <SelectItem value="hydration">Hydration</SelectItem>
                      <SelectItem value="food">Food</SelectItem>
                      <SelectItem value="tools">Tools</SelectItem>
                      <SelectItem value="shelter">Shelter</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Notes (Optional)</label>
                  <Textarea
                    placeholder="Add any notes about this item..."
                    value={newGearNotes}
                    onChange={(e) => setNewGearNotes(e.target.value)}
                    rows={3}
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={addGearItem} className="flex-1">
                    <Plus size={16} className="mr-2" />
                    Add Item
                  </Button>
                  <Button variant="outline" onClick={() => setShowAddGearForm(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            /* Add New Gear Button */
            <Button className="w-full" variant="outline" onClick={() => setShowAddGearForm(true)}>
              <Plus size={20} className="mr-2" />
              Add Gear Item
            </Button>
          )}

          {/* Gear List - Grouped by Category */}
          <div className="space-y-3">
            {['clothing', 'footwear', 'bags', 'electronics', 'safety', 'hydration', 'food', 'tools', 'shelter', 'other'].map((category) => {
              const categoryItems = gearItems.filter(item => item.category === category)
              
              if (categoryItems.length === 0) return null
              
              return (
                <div key={category} className="border border-border rounded-lg overflow-hidden">
                  {/* Category Header */}
                  <div className="flex items-center gap-2 px-3 py-3 bg-muted border-b border-border">
                    <Package size={16} className="text-foreground" />
                    <h3 className="text-sm font-semibold capitalize text-foreground">
                      {category} ({categoryItems.length})
                    </h3>
                  </div>
                  
                  {/* Category Items */}
                  <div className="divide-y divide-border">
                    {categoryItems.map((item) => (
                      <div key={item.id} className="flex items-start justify-between p-3 bg-card hover:bg-muted/20 transition-colors">
                        <div className="flex-1">
                          <p className="text-sm font-medium">{item.name}</p>
                          {item.notes && (
                            <p className="text-xs text-muted-foreground mt-1">{item.notes}</p>
                          )}
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => deleteGearItem(item.id)}
                          className="text-destructive hover:text-destructive ml-2"
                        >
                          <Trash size={14} />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Empty state */}
          {gearItems.length === 0 && !showAddGearForm && (
            <Card className="p-8 text-center">
              <Package size={48} className="mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No gear items yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Start building your gear collection by adding your first item.
              </p>
              <Button onClick={() => setShowAddGearForm(true)}>
                <Plus size={16} className="mr-2" />
                Add Your First Item
              </Button>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}