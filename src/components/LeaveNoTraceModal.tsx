import { useState, useRef, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'

interface LeaveNoTraceModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function LeaveNoTraceModal({ isOpen, onClose }: LeaveNoTraceModalProps) {
  const [hasReadLeaveNoTrace, setHasReadLeaveNoTrace] = useKV<boolean>('hasReadLeaveNoTrace', false)
  const [attestChecked, setAttestChecked] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scrollElement = scrollAreaRef.current?.querySelector('[data-radix-scroll-area-viewport]')
    
    if (!scrollElement) return

    const handleScroll = () => {
      const scrollTop = scrollElement.scrollTop
      const scrollHeight = scrollElement.scrollHeight - scrollElement.clientHeight
      const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0
      setScrollProgress(Math.min(progress, 100))
    }

    scrollElement.addEventListener('scroll', handleScroll)
    handleScroll()

    return () => scrollElement.removeEventListener('scroll', handleScroll)
  }, [isOpen])

  const handleAttest = () => {
    if (attestChecked) {
      setHasReadLeaveNoTrace(true)
      setAttestChecked(false)
      onClose()
    }
  }

  const handleClose = () => {
    setAttestChecked(false)
    setScrollProgress(0)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md h-[85vh] flex flex-col gap-0">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>Leave No Trace</DialogTitle>
        </DialogHeader>

        <div className="relative flex-1 flex flex-col">
          <div className="h-1.5 bg-muted rounded-full overflow-hidden mb-3 flex-shrink-0">
            <div 
              className="h-full bg-primary transition-all duration-300 ease-out rounded-full"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>

          <ScrollArea ref={scrollAreaRef} className="flex-1 -mx-6 px-6">
            <div className="space-y-4 text-sm pr-4">
              <p className="text-muted-foreground">
                The Leave No Trace Seven Principles are a framework for outdoor ethics promoted by the Leave No Trace Center for Outdoor Ethics to help visitors enjoy outdoor spaces responsibly and minimize their impact on the environment.
              </p>

              <div className="space-y-3">
                <div>
                  <h4 className="font-semibold text-foreground mb-1">1. Plan Ahead and Prepare</h4>
                  <p className="text-muted-foreground">
                    Know the regulations and special concerns for the area you'll visit. Prepare for extreme weather, hazards, and emergencies. Schedule your trip to avoid times of high use. Visit in small groups when possible. Repackage food to minimize waste. Use a map and compass to eliminate the use of marking paint, rock cairns or flagging.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-foreground mb-1">2. Travel and Camp on Durable Surfaces</h4>
                  <p className="text-muted-foreground">
                    Durable surfaces include established trails and campsites, rock, gravel, dry grasses or snow. Protect riparian areas by camping at least 200 feet from lakes and streams. Good campsites are found, not made. Altering a site is not necessary. In popular areas, concentrate use on existing trails and campsites. Walk single file in the middle of the trail, even when wet or muddy. Keep campsites small. Focus activity in areas where vegetation is absent.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-foreground mb-1">3. Dispose of Waste Properly</h4>
                  <p className="text-muted-foreground">
                    Pack it in, pack it out. Inspect your campsite and rest areas for trash or spilled foods. Pack out all trash, leftover food, and litter. Deposit solid human waste in catholes dug 6 to 8 inches deep at least 200 feet from water, camp, and trails. Cover and disguise the cathole when finished. Pack out toilet paper and hygiene products. To wash yourself or your dishes, carry water 200 feet away from streams or lakes and use small amounts of biodegradable soap. Scatter strained dishwater.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-foreground mb-1">4. Leave What You Find</h4>
                  <p className="text-muted-foreground">
                    Preserve the past: examine, but do not touch, cultural or historic structures and artifacts. Leave rocks, plants and other natural objects as you find them. Avoid introducing or transporting non-native species. Do not build structures, furniture, or dig trenches.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-foreground mb-1">5. Minimize Campfire Impacts</h4>
                  <p className="text-muted-foreground">
                    Campfires can cause lasting impacts to the backcountry. Use a lightweight stove for cooking and enjoy a candle lantern for light. Where fires are permitted, use established fire rings, fire pans, or mound fires. Keep fires small. Only use sticks from the ground that can be broken by hand. Burn all wood and coals to ash, put out campfires completely, then scatter cool ashes.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-foreground mb-1">6. Respect Wildlife</h4>
                  <p className="text-muted-foreground">
                    Observe wildlife from a distance. Do not follow or approach them. Never feed animals. Feeding wildlife damages their health, alters natural behaviors, and exposes them to predators and other dangers. Protect wildlife and your food by storing rations and trash securely. Control pets at all times, or leave them at home. Avoid wildlife during sensitive times: mating, nesting, raising young, or winter.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-foreground mb-1">7. Be Considerate of Other Visitors</h4>
                  <p className="text-muted-foreground">
                    Respect other visitors and protect the quality of their experience. Be courteous. Yield to other users on the trail. Step to the downhill side of the trail when encountering pack stock. Take breaks and camp away from trails and other visitors. Let nature's sounds prevail. Avoid loud voices and noises.
                  </p>
                </div>
              </div>

              <p className="text-xs text-muted-foreground italic pt-2">
                Source: Leave No Trace Center for Outdoor Ethics (lnt.org)
              </p>
            </div>
          </ScrollArea>
        </div>

        <DialogFooter className="flex-shrink-0 flex-col gap-3 sm:flex-col pt-4">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="attest" 
              checked={attestChecked}
              onCheckedChange={(checked) => setAttestChecked(checked === true)}
            />
            <Label 
              htmlFor="attest" 
              className="text-sm font-normal cursor-pointer"
            >
              Attest to the Leave No Trace principles
            </Label>
          </div>
          <div className="flex gap-2 w-full">
            <Button variant="outline" onClick={handleClose} className="flex-1">
              Close
            </Button>
            <Button 
              onClick={handleAttest} 
              disabled={!attestChecked}
              className="flex-1"
            >
              Attest
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
