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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import { 
  Backpack, 
  Plus, 
  Check, 
  Copy,
  Trash,
  Package,
  X,
  ShoppingBag,
  PencilSimple,
  Printer,
  Share
} from '@phosphor-icons/react'
import { toast } from 'sonner'
import { useBadgeTracking } from '@/hooks/useBadgeTracking'

interface MasterGearItem {
  id: string
  name: string
  category: string
  notes?: string
  inMyGear: boolean
  packLists: Record<string, {
    packed: boolean
    addedAt: number
  }>
}

interface PackList {
  id: string
  name: string
  activity: string
  isTemplate?: boolean
}

// Categories used throughout the app
const GEAR_CATEGORIES = [
  'clothing',
  'footwear', 
  'bags',
  'electronics',
  'safety',
  'hydration',
  'food',
  'tools',
  'shelter',
  'other'
] as const

type GearCategory = typeof GEAR_CATEGORIES[number]

export default function GearScreen() {
  const [masterGearItems, setMasterGearItems] = useKV<MasterGearItem[]>('masterGearItems', [
    { 
      id: '1', 
      name: 'Hiking boots', 
      category: 'footwear',
      inMyGear: true,
      packLists: {}
    },
    { 
      id: '2', 
      name: 'Daypack', 
      category: 'bags',
      inMyGear: true,
      packLists: {}
    },
    { 
      id: '3', 
      name: 'Camera', 
      category: 'electronics',
      inMyGear: true,
      packLists: {}
    },
    { 
      id: '4', 
      name: 'Sun hat', 
      category: 'clothing',
      inMyGear: true,
      packLists: {}
    },
  ])
  const [packLists, setPackLists] = useKV<PackList[]>('packLists', [])
  const [gearCategories, setGearCategories] = useKV<string[]>('gearCategories', [...GEAR_CATEGORIES])
  const [shareCount, setShareCount] = useKV<number>('shareCount', 0)
  const [showBadgeCelebration, setShowBadgeCelebration] = useKV<boolean>('showShareBadgeCelebration', false)
  const { checkBadgeProgress } = useBadgeTracking()

  // Add navigation handler
  const handleNavigateToPackLists = () => {
    // Dispatch custom event to navigate to pack lists
    const event = new CustomEvent('navigate-to-pack-lists')
    document.dispatchEvent(event)
  }
  const [activeTab, setActiveTab] = useState('lists')
  const [selectedList, setSelectedList] = useState<string | null>(null)
  const [newItemName, setNewItemName] = useState('')
  const [newItemCategory, setNewItemCategory] = useState('')
  const [newItemNotes, setNewItemNotes] = useState('')
  const [showAddGearForm, setShowAddGearForm] = useState(false)
  const [showCreateListForm, setShowCreateListForm] = useState(false)
  const [showAddFromGearDialog, setShowAddFromGearDialog] = useState(false)
  const [showAddItemDialog, setShowAddItemDialog] = useState(false)
  const [showCategoryForm, setShowCategoryForm] = useState(false)
  const [newGearName, setNewGearName] = useState('')
  const [newGearCategory, setNewGearCategory] = useState('')
  const [newGearNotes, setNewGearNotes] = useState('')
  const [newListName, setNewListName] = useState('')
  const [newListActivity, setNewListActivity] = useState('')
  const [newCategoryName, setNewCategoryName] = useState('')
  const [selectedGearItems, setSelectedGearItems] = useState<Set<string>>(new Set())
  const [showEditListDialog, setShowEditListDialog] = useState(false)
  const [editingListId, setEditingListId] = useState<string | null>(null)
  const [editListName, setEditListName] = useState('')
  const [editListActivity, setEditListActivity] = useState('')
  const [showActivityForm, setShowActivityForm] = useState(false)
  const [newActivityName, setNewActivityName] = useState('')
  const [activityTypes, setActivityTypes] = useKV<string[]>('activityTypes', [
    'hiking',
    'paddling',
    'camping',
    'biking',
    'photography',
    'fishing',
    'birdwatching',
    'other'
  ])

  // Derived data from master list
  const selectedPackList = packLists.find(list => list.id === selectedList)
  const packListItems = selectedList ? masterGearItems.filter(item => item.packLists[selectedList]) : []
  const packedItems = packListItems.filter(item => item.packLists[selectedList!]?.packed).length
  const totalItems = packListItems.length
  const packedPercentage = totalItems > 0 ? (packedItems / totalItems) * 100 : 0
  const myGearItems = masterGearItems.filter(item => item.inMyGear)

  const toggleItem = (listId: string, itemId: string) => {
    setMasterGearItems(prev => prev.map(item => 
      item.id === itemId && item.packLists[listId]
        ? {
            ...item,
            packLists: {
              ...item.packLists,
              [listId]: {
                ...item.packLists[listId],
                packed: !item.packLists[listId].packed
              }
            }
          }
        : item
    ))
  }

  const addCustomItem = (listId: string) => {
    if (!newItemName.trim() || !newItemCategory) return
    
    const newItem: MasterGearItem = {
      id: Date.now().toString(),
      name: newItemName,
      category: newItemCategory,
      notes: newItemNotes,
      inMyGear: false,
      packLists: {
        [listId]: {
          packed: false,
          addedAt: Date.now()
        }
      }
    }

    setMasterGearItems(prev => [...prev, newItem])
    setNewItemName('')
    setNewItemCategory('')
    setNewItemNotes('')
    setShowAddItemDialog(false)
  }

  const addGearItem = () => {
    if (!newGearName.trim() || !newGearCategory) return
    
    const newItem: MasterGearItem = {
      id: Date.now().toString(),
      name: newGearName,
      category: newGearCategory,
      notes: newGearNotes,
      inMyGear: true,
      packLists: {}
    }

    setMasterGearItems(prev => [...prev, newItem])
    setNewGearName('')
    setNewGearCategory('')
    setNewGearNotes('')
    setShowAddGearForm(false)
  }

  const addGearItemsToList = (listId: string) => {
    if (selectedGearItems.size === 0) return

    setMasterGearItems(prev => prev.map(item => 
      selectedGearItems.has(item.id)
        ? {
            ...item,
            packLists: {
              ...item.packLists,
              [listId]: {
                packed: false,
                addedAt: Date.now()
              }
            }
          }
        : item
    ))

    setSelectedGearItems(new Set())
    setShowAddFromGearDialog(false)
  }

  const addPackItemToGear = (item: MasterGearItem) => {
    if (item.inMyGear) return // Already in gear

    setMasterGearItems(prev => prev.map(gearItem => 
      gearItem.id === item.id
        ? { ...gearItem, inMyGear: true }
        : gearItem
    ))
  }

  const deleteGearItem = (itemId: string) => {
    setMasterGearItems(prev => prev.map(item => 
      item.id === itemId
        ? { ...item, inMyGear: false }
        : item
    ))
  }

  const deletePackListItem = (listId: string, itemId: string) => {
    setMasterGearItems(prev => prev.map(item => 
      item.id === itemId && item.packLists[listId]
        ? {
            ...item,
            packLists: Object.fromEntries(
              Object.entries(item.packLists).filter(([key]) => key !== listId)
            )
          }
        : item
    ))
  }

  const deletePackList = (listId: string) => {
    setPackLists(prev => prev.filter(list => list.id !== listId))
    // Remove pack list entries from all items
    setMasterGearItems(prev => prev.map(item => ({
      ...item,
      packLists: Object.fromEntries(
        Object.entries(item.packLists).filter(([key]) => key !== listId)
      )
    })))
  }

  const addCategory = () => {
    if (!newCategoryName.trim()) return
    
    const categoryName = newCategoryName.toLowerCase().trim()
    if (!gearCategories.includes(categoryName)) {
      setGearCategories(prev => [...prev, categoryName])
    }
    setNewCategoryName('')
    setShowCategoryForm(false)
  }

  const addActivity = () => {
    if (!newActivityName.trim()) return
    
    const activityName = newActivityName.toLowerCase().trim()
    if (!activityTypes.includes(activityName)) {
      setActivityTypes(prev => [...prev, activityName])
    }
    setNewActivityName('')
    setShowActivityForm(false)
  }

  const printPackList = (list: PackList) => {
    const items = masterGearItems.filter(item => item.packLists[list.id])
    const packed = items.filter(item => item.packLists[list.id]?.packed).length
    const total = items.length
    
    // Create print content
    const printContent = `
      <html>
        <head>
          <title>${list.name} - Pack List</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              max-width: 8.5in; 
              margin: 0 auto; 
              padding: 1in;
              line-height: 1.4;
            }
            h1 { 
              color: #2d3748; 
              border-bottom: 2px solid #2d3748; 
              padding-bottom: 10px;
              margin-bottom: 20px;
            }
            .meta { 
              color: #666; 
              margin-bottom: 30px; 
              font-size: 14px;
            }
            .category {
              margin-bottom: 25px;
            }
            .category-title {
              font-weight: bold;
              color: #2d3748;
              margin-bottom: 10px;
              padding-bottom: 5px;
              border-bottom: 1px solid #e2e8f0;
              text-transform: capitalize;
            }
            .item {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 8px 0;
              border-bottom: 1px dotted #cbd5e0;
            }
            .item:last-child {
              border-bottom: none;
            }
            .item-name {
              font-weight: 500;
            }
            .item-notes {
              font-size: 12px;
              color: #666;
              font-style: italic;
              margin-top: 2px;
            }
            .checkbox {
              width: 16px;
              height: 16px;
              border: 1px solid #cbd5e0;
              display: inline-block;
              margin-right: 8px;
            }
            .packed .checkbox {
              background-color: #48bb78;
              border-color: #48bb78;
            }
            .packed .checkbox:after {
              content: '✓';
              color: white;
              font-size: 12px;
              line-height: 14px;
              text-align: center;
              display: block;
            }
            .packed .item-name {
              text-decoration: line-through;
              color: #a0aec0;
            }
            @media print {
              body { margin: 0; padding: 0.5in; }
            }
          </style>
        </head>
        <body>
          <h1>${list.name}</h1>
          <div class="meta">
            <div><strong>Activity:</strong> ${list.activity.charAt(0).toUpperCase() + list.activity.slice(1)}</div>
            <div><strong>Progress:</strong> ${packed}/${total} items packed (${total > 0 ? Math.round((packed/total) * 100) : 0}%)</div>
            <div><strong>Generated:</strong> ${new Date().toLocaleDateString()}</div>
          </div>
          ${gearCategories.map(category => {
            const categoryItems = items.filter(item => item.category === category)
            if (categoryItems.length === 0) return ''
            
            return `
              <div class="category">
                <div class="category-title">${category} (${categoryItems.length})</div>
                ${categoryItems.map(item => {
                  const isPacked = item.packLists[list.id]?.packed
                  return `
                    <div class="item ${isPacked ? 'packed' : ''}">
                      <div>
                        <span class="checkbox"></span>
                        <span class="item-name">${item.name}</span>
                        ${item.notes ? `<div class="item-notes">${item.notes}</div>` : ''}
                      </div>
                    </div>
                  `
                }).join('')}
              </div>
            `
          }).join('')}
        </body>
      </html>
    `
    
    // Open print window
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(printContent)
      printWindow.document.close()
      printWindow.focus()
      printWindow.print()
      printWindow.close()
    }
  }

  const sharePackList = async (list: PackList) => {
    const items = masterGearItems.filter(item => item.packLists[list.id])
    const packed = items.filter(item => item.packLists[list.id]?.packed).length
    const total = items.length
    const percentage = total > 0 ? Math.round((packed / total) * 100) : 0

    const categorizedItems = gearCategories
      .map(category => {
        const categoryItems = items.filter(item => item.category === category)
        return { category, items: categoryItems }
      })
      .filter(cat => cat.items.length > 0)

    let shareText = `${list.name}\n`
    shareText += `Activity: ${list.activity.charAt(0).toUpperCase() + list.activity.slice(1)}\n`
    shareText += `Progress: ${packed}/${total} items packed (${percentage}%)\n\n`

    categorizedItems.forEach(({ category, items: catItems }) => {
      shareText += `${category.toUpperCase()} (${catItems.length}):\n`
      catItems.forEach(item => {
        const isPacked = item.packLists[list.id]?.packed
        shareText += `${isPacked ? '✓' : '☐'} ${item.name}\n`
        if (item.notes) {
          shareText += `  Note: ${item.notes}\n`
        }
      })
      shareText += '\n'
    })

    shareText += `Created with Easy Outdoors FL`

    if (navigator.share) {
      try {
        await navigator.share({
          title: list.name,
          text: shareText
        })
        
        setShareCount((prev = 0) => {
          const newCount = prev + 1
          const newBadgeLevel = checkBadgeProgress('sharing-is-caring', newCount)
          if (newBadgeLevel) {
            setShowBadgeCelebration(true)
            const event = new CustomEvent('badge-earned', { 
              detail: { 
                badgeId: 'sharing-is-caring',
                badgeName: 'Sharing is Caring',
                level: newBadgeLevel 
              } 
            })
            document.dispatchEvent(event)
          }
          return newCount
        })
        
        toast.success('Pack list shared successfully!')
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          console.error('Share failed:', error)
          fallbackShare(shareText, list.name)
        }
      }
    } else {
      fallbackShare(shareText, list.name)
    }
  }

  const fallbackShare = (text: string, listName: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => {
          setShareCount((prev = 0) => {
            const newCount = prev + 1
            const newBadgeLevel = checkBadgeProgress('sharing-is-caring', newCount)
            if (newBadgeLevel) {
              setShowBadgeCelebration(true)
              const event = new CustomEvent('badge-earned', { 
                detail: { 
                  badgeId: 'sharing-is-caring',
                  badgeName: 'Sharing is Caring',
                  level: newBadgeLevel 
                } 
              })
              document.dispatchEvent(event)
            }
            return newCount
          })
          
          toast.success('Pack list copied to clipboard!')
        })
        .catch(() => {
          toast.error('Unable to copy pack list')
        })
    } else {
      const textArea = document.createElement('textarea')
      textArea.value = text
      textArea.style.position = 'fixed'
      textArea.style.left = '-999999px'
      textArea.style.top = '-999999px'
      document.body.appendChild(textArea)
      textArea.focus()
      textArea.select()
      try {
        document.execCommand('copy')
        textArea.remove()
        
        setShareCount((prev = 0) => {
          const newCount = prev + 1
          const newBadgeLevel = checkBadgeProgress('sharing-is-caring', newCount)
          if (newBadgeLevel) {
            setShowBadgeCelebration(true)
            const event = new CustomEvent('badge-earned', { 
              detail: { 
                badgeId: 'sharing-is-caring',
                badgeName: 'Sharing is Caring',
                level: newBadgeLevel 
              } 
            })
            document.dispatchEvent(event)
          }
          return newCount
        })
        
        toast.success('Pack list copied to clipboard!')
      } catch {
        textArea.remove()
        toast.error('Unable to copy pack list')
      }
    }
  }

  const confirmDeletePackList = (listId: string) => {
    deletePackList(listId)
  }

  const createNewList = () => {
    if (!newListName.trim() || !newListActivity) return
    
    const newList: PackList = {
      id: Date.now().toString(),
      name: newListName,
      activity: newListActivity,
      isTemplate: false
    }

    setPackLists(prev => [...prev, newList])
    setNewListName('')
    setNewListActivity('')
    setShowCreateListForm(false)
  }

  const createFromTemplate = (template: { name: string; activity: string; items: string[] }) => {
    const newListId = Date.now().toString()
    
    // Create the pack list
    const newList: PackList = {
      id: newListId,
      name: template.name,
      activity: template.activity,
      isTemplate: false
    }

    setPackLists(prev => [...prev, newList])

    // Add template items to master gear list
    const templateItems: MasterGearItem[] = template.items.map((itemName, index) => {
      // Check if this item already exists in master list (case-insensitive)
      const existingItem = masterGearItems.find(item => 
        item.name.toLowerCase() === itemName.toLowerCase()
      )

      if (existingItem) {
        // Add to existing item's pack lists
        setMasterGearItems(prev => prev.map(item => 
          item.id === existingItem.id
            ? {
                ...item,
                packLists: {
                  ...item.packLists,
                  [newListId]: {
                    packed: false,
                    addedAt: Date.now()
                  }
                }
              }
            : item
        ))
        return existingItem
      } else {
        // Create new item
        return {
          id: `${Date.now()}-${index}`,
          name: itemName,
          category: getCategoryForItem(itemName),
          inMyGear: false,
          packLists: {
            [newListId]: {
              packed: false,
              addedAt: Date.now()
            }
          }
        }
      }
    })

    // Add any new items that weren't already in the master list
    const newItems = templateItems.filter(item => 
      !masterGearItems.some(existing => existing.id === item.id)
    )
    
    if (newItems.length > 0) {
      setMasterGearItems(prev => [...prev, ...newItems])
    }
  }

  const editPackList = () => {
    if (!editListName.trim() || !editListActivity || !editingListId) return
    
    setPackLists(prev => prev.map(list => 
      list.id === editingListId
        ? { ...list, name: editListName, activity: editListActivity }
        : list
    ))
    
    setEditingListId(null)
    setEditListName('')
    setEditListActivity('')
    setShowEditListDialog(false)
  }

  const openEditDialog = (list: PackList) => {
    setEditingListId(list.id)
    setEditListName(list.name)
    setEditListActivity(list.activity)
    setShowEditListDialog(true)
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

  if (selectedList && selectedPackList) {
    return (
      <div className="p-2">
        {/* Header */}
        <div className="flex items-center gap-2 mb-3">
          <Button variant="ghost" size="icon" onClick={() => {
            // Clear any edit dialog state when navigating back
            setShowEditListDialog(false)
            setEditingListId(null)
            setEditListName('')
            setEditListActivity('')
            setSelectedList(null)
          }} className="h-8 w-8">
            ←
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-base font-semibold">{selectedPackList.name}</h2>
              {selectedPackList.isTemplate && (
                <Badge variant="secondary" className="text-xs h-4">Template</Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground capitalize">
              {selectedPackList.activity} • {packedItems}/{totalItems} packed
            </p>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => sharePackList(selectedPackList)}
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              title="Share pack list"
            >
              <Share size={16} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => printPackList(selectedPackList)}
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              title="Print pack list"
            >
              <Printer size={16} />
            </Button>
            {!selectedPackList.isTemplate && (
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  openEditDialog(selectedPackList)
                }}
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
              >
                <PencilSimple size={16} />
              </Button>
            )}
            {!selectedPackList.isTemplate && (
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
                      Are you sure you want to delete "{selectedPackList.name}"? This action cannot be undone.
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
        </div>

        {/* Progress */}
        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Packing Progress</span>
              <span className="text-sm text-muted-foreground">{Math.round(packedPercentage)}%</span>
            </div>
            <Progress value={packedPercentage} className="h-2" />
          </CardContent>
        </Card>

        {/* Add Items Actions */}
        <div className="space-y-2 mb-4">
          {/* Add from My Gear */}
          <Dialog open={showAddFromGearDialog} onOpenChange={setShowAddFromGearDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full">
                <ShoppingBag size={16} className="mr-2" />
                Add from My Gear
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add Items from My Gear</DialogTitle>
                <DialogDescription>
                  Select items from your gear collection to add to this pack list.
                </DialogDescription>
              </DialogHeader>
              <div className="max-h-64 overflow-y-auto space-y-2">
                {gearCategories.map(category => {
                  const categoryItems = myGearItems.filter(item => 
                    item.category === category && !item.packLists[selectedList!]
                  )
                  if (categoryItems.length === 0) return null
                  
                  return (
                    <div key={category} className="space-y-1">
                      <h4 className="font-medium text-sm capitalize text-muted-foreground">
                        {category}
                      </h4>
                      {categoryItems.map(item => (
                        <div key={item.id} className="flex items-center space-x-2 p-2 rounded border">
                          <Checkbox
                            id={item.id}
                            checked={selectedGearItems.has(item.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedGearItems(prev => new Set([...prev, item.id]))
                              } else {
                                setSelectedGearItems(prev => {
                                  const newSet = new Set(prev)
                                  newSet.delete(item.id)
                                  return newSet
                                })
                              }
                            }}
                          />
                          <label htmlFor={item.id} className="text-sm font-medium flex-1 cursor-pointer">
                            {item.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  )
                })}
                {myGearItems.filter(item => !item.packLists[selectedList!]).length === 0 && (
                  <p className="text-center text-muted-foreground text-sm py-4">
                    No items available to add from your gear collection.
                  </p>
                )}
              </div>
              <DialogFooter>
                <Button
                  onClick={() => addGearItemsToList(selectedList!)}
                  disabled={selectedGearItems.size === 0}
                >
                  Add {selectedGearItems.size} Item{selectedGearItems.size !== 1 ? 's' : ''}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Add Custom Item */}
          <Dialog open={showAddItemDialog} onOpenChange={setShowAddItemDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full">
                <Plus size={16} className="mr-2" />
                Add New Item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Item</DialogTitle>
                <DialogDescription>
                  Add a new item to this pack list. You can also add it to your gear collection.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium mb-1 block">Item Name</label>
                  <Input
                    placeholder="Enter item name..."
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Category</label>
                  <Select value={newItemCategory} onValueChange={setNewItemCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {gearCategories.map(category => (
                        <SelectItem key={category} value={category}>
                          {category.charAt(0).toUpperCase() + category.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Notes (Optional)</label>
                  <Textarea
                    placeholder="Add any notes..."
                    value={newItemNotes}
                    onChange={(e) => setNewItemNotes(e.target.value)}
                    rows={2}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => addCustomItem(selectedList)}>
                  Add Item
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Gear Items */}
        <div className="space-y-2 mb-4">
          {packListItems.map((item) => {
            const packInfo = item.packLists[selectedList]
            
            return (
              <Card key={item.id} className={`transition-colors ${
                packInfo?.packed ? 'bg-primary/5 border-primary/20' : ''
              }`}>
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`h-6 w-6 rounded-full border ${
                        packInfo?.packed 
                          ? 'bg-primary border-primary text-primary-foreground' 
                          : 'border-muted-foreground'
                      }`}
                      onClick={() => toggleItem(selectedList, item.id)}
                    >
                      {packInfo?.packed && <Check size={12} />}
                    </Button>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className={`text-sm font-medium ${
                          packInfo?.packed ? 'line-through text-muted-foreground' : ''
                        }`}>
                          {item.name}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground capitalize">
                        {item.category}
                      </p>
                      {item.notes && (
                        <p className="text-xs text-muted-foreground mt-1">{item.notes}</p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      {item.inMyGear ? (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-primary"
                          title="Item is in My Gear"
                        >
                          <Backpack size={12} />
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => addPackItemToGear(item)}
                          className="h-6 w-6 text-primary hover:text-primary"
                          title="Add to My Gear"
                        >
                          <Plus size={12} />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deletePackListItem(selectedList, item.id)}
                        className="h-6 w-6 text-destructive hover:text-destructive"
                        title="Remove from pack list"
                      >
                        <X size={12} />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="p-2">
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
                      {activityTypes.map(activity => (
                        <SelectItem key={activity} value={activity}>
                          {activity.charAt(0).toUpperCase() + activity.slice(1)}
                        </SelectItem>
                      ))}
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
          {packLists.map((list) => {
            const listItems = masterGearItems.filter(item => item.packLists[list.id])
            const packed = listItems.filter(item => item.packLists[list.id]?.packed).length
            const total = listItems.length
            const percentage = total > 0 ? (packed / total) * 100 : 0

            return (
              <Card key={list.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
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
                    <div className="flex gap-1">
                      {!list.isTemplate && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation()
                            sharePackList(list)
                          }}
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          title="Share pack list"
                        >
                          <Share size={14} />
                        </Button>
                      )}
                      {!list.isTemplate && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation()
                            openEditDialog(list)
                          }}
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        >
                          <PencilSimple size={14} />
                        </Button>
                      )}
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

        <TabsContent value="gear" className="space-y-3">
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
                  <div className="space-y-2">
                    <Select value={newGearCategory} onValueChange={setNewGearCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {gearCategories.map(category => (
                          <SelectItem key={category} value={category}>
                            {category.charAt(0).toUpperCase() + category.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {!showCategoryForm ? (
                      <Button 
                        type="button"
                        variant="ghost" 
                        size="sm"
                        onClick={() => setShowCategoryForm(true)}
                        className="w-full text-xs"
                      >
                        <Plus size={12} className="mr-1" />
                        Add New Category
                      </Button>
                    ) : (
                      <div className="flex gap-1">
                        <Input
                          placeholder="New category name..."
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                          className="h-8 text-xs"
                          onKeyPress={(e) => e.key === 'Enter' && addCategory()}
                        />
                        <Button size="icon" onClick={addCategory} className="h-8 w-8">
                          <Check size={12} />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => {
                            setShowCategoryForm(false)
                            setNewCategoryName('')
                          }}
                          className="h-8 w-8"
                        >
                          <X size={12} />
                        </Button>
                      </div>
                    )}
                  </div>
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
          <div className="border border-border rounded-lg overflow-hidden bg-card">
            <div className="max-h-[calc(100vh-200px)] overflow-y-auto">
              {gearCategories.map(category => {
                const categoryItems = myGearItems.filter(item => item.category === category)
                if (categoryItems.length === 0) return null

                return (
                  <div key={category}>
                    {/* Category Header */}
                    <div className="sticky top-0 bg-muted/60 backdrop-blur-sm border-b border-border px-4 py-2">
                      <h3 className="font-semibold text-sm capitalize text-foreground">
                        {category} ({categoryItems.length})
                      </h3>
                    </div>

                    {/* Category Items */}
                    {categoryItems.map((item, index) => {
                      return (
                        <div key={item.id} className={`p-4 hover:bg-muted/30 transition-colors ${index < categoryItems.length - 1 ? "border-b border-border" : ""}`}>
                          <div className="flex items-start gap-3">
                            {/* Icon */}
                            <div className="flex-shrink-0 mt-0.5">
                              <Package size={20} className="text-primary" />
                            </div>

                            {/* Content - 2 lines */}
                            <div className="flex-1 min-w-0 space-y-1">
                              {/* First line: Item name and delete icon */}
                              <div className="flex items-center justify-between">
                                <h4 className="font-bold text-sm truncate flex-1">
                                  {item.name}
                                </h4>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => deleteGearItem(item.id)}
                                  className="h-6 w-6 text-destructive hover:text-destructive flex-shrink-0"
                                >
                                  <Trash size={14} />
                                </Button>
                              </div>



                              {/* Notes (if present) */}
                              {item.notes && (
                                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                  {item.notes}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Empty state */}
          {myGearItems.length === 0 && !showAddGearForm && (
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

          {/* Show message when all categories are empty but user has gear */}
          {myGearItems.length > 0 && gearCategories.every(category => myGearItems.filter(item => item.category === category).length === 0) && (
            <Card className="p-8 text-center">
              <Package size={48} className="mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No items in visible categories</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Your gear items may be in categories that are not currently displayed.
              </p>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Edit Pack List Dialog */}
      <Dialog open={showEditListDialog} onOpenChange={(open) => {
        setShowEditListDialog(open)
        if (!open) {
          setEditingListId(null)
          setEditListName('')
          setEditListActivity('')
          setShowActivityForm(false)
          setNewActivityName('')
        }
      }}>
        <DialogContent className="max-w-md bg-background text-foreground">
          <DialogHeader>
            <DialogTitle>Edit Pack List</DialogTitle>
            <DialogDescription>
              Update the name and activity type for this pack list.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium mb-1 block">List Name</label>
              <Input
                placeholder="Enter pack list name..."
                value={editListName}
                onChange={(e) => setEditListName(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Activity Type</label>
              <div className="space-y-2">
                <Select value={editListActivity} onValueChange={setEditListActivity}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select activity type" />
                  </SelectTrigger>
                  <SelectContent>
                    {activityTypes.map(activity => (
                      <SelectItem key={activity} value={activity}>
                        {activity.charAt(0).toUpperCase() + activity.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {!showActivityForm ? (
                  <Button 
                    type="button"
                    variant="ghost" 
                    size="sm"
                    onClick={() => setShowActivityForm(true)}
                    className="w-full text-xs"
                  >
                    <Plus size={12} className="mr-1" />
                    Add New Activity Type
                  </Button>
                ) : (
                  <div className="flex gap-1">
                    <Input
                      placeholder="New activity type..."
                      value={newActivityName}
                      onChange={(e) => setNewActivityName(e.target.value)}
                      className="h-8 text-xs"
                      onKeyPress={(e) => e.key === 'Enter' && addActivity()}
                    />
                    <Button size="icon" onClick={addActivity} className="h-8 w-8">
                      <Check size={12} />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => {
                        setShowActivityForm(false)
                        setNewActivityName('')
                      }}
                      className="h-8 w-8"
                    >
                      <X size={12} />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowEditListDialog(false)
              setEditingListId(null)
              setEditListName('')
              setEditListActivity('')
              setShowActivityForm(false)
              setNewActivityName('')
            }}>
              Cancel
            </Button>
            <Button 
              onClick={editPackList}
              disabled={!editListName.trim() || !editListActivity}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}