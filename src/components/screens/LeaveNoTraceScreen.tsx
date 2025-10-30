import { useState, useRef, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { ArrowLeft } from '@phosphor-icons/react'

interface LeaveNoTraceScreenProps {
  onBack: () => void
}

export default function LeaveNoTraceScreen({ onBack }: LeaveNoTraceScreenProps) {
  const [hasReadLeaveNoTrace, setHasReadLeaveNoTrace] = useKV<boolean>('hasReadLeaveNoTrace', false)
  const [attestChecked, setAttestChecked] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (hasReadLeaveNoTrace) {
      setAttestChecked(true)
    }
  }, [hasReadLeaveNoTrace])

  useEffect(() => {
    const scrollElement = scrollContainerRef.current
    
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
  }, [])

  const handleAttest = () => {
    if (attestChecked) {
      setHasReadLeaveNoTrace(true)
      setAttestChecked(false)
      onBack()
    }
  }

  const handleClose = () => {
    setAttestChecked(false)
    setScrollProgress(0)
    onBack()
  }

  return (
    <div className="h-full flex flex-col bg-background">
      <div className="flex-shrink-0 p-2">
        <div className="bg-background/95 backdrop-blur-sm border border-border rounded-lg p-3">
          <div className="flex items-start gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              className="h-8 w-8 mt-1"
            >
              <ArrowLeft size={18} />
            </Button>
            <div className="flex-1 min-w-0">
              <h1 className="font-bold text-base line-clamp-2 leading-tight">Leave No Trace</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="h-1.5 bg-muted flex-shrink-0 mx-2">
        <div 
          className="h-full bg-primary transition-all duration-300 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto px-2 py-3"
      >
        <div className="space-y-4 text-sm max-w-2xl mx-auto pb-32">
          <p className="text-muted-foreground">
            The Leave No Trace Seven Principles are a framework for outdoor ethics promoted by the Leave No Trace Center for Outdoor Ethics to help visitors enjoy outdoor spaces responsibly and minimize their impact on the environment.
          </p>

          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-foreground mb-2">1. Plan Ahead and Prepare</h4>
              <p className="text-muted-foreground">
                Know the regulations and special concerns for the area you'll visit. Prepare for extreme weather, hazards, and emergencies. Schedule your trip to avoid times of high use. Visit in small groups when possible. Repackage food to minimize waste. Use a map and compass to eliminate the use of marking paint, rock cairns or flagging.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-2">2. Travel and Camp on Durable Surfaces</h4>
              <p className="text-muted-foreground">
                Durable surfaces include established trails and campsites, rock, gravel, dry grasses or snow. Protect riparian areas by camping at least 200 feet from lakes and streams. Good campsites are found, not made. Altering a site is not necessary. In popular areas, concentrate use on existing trails and campsites. Walk single file in the middle of the trail, even when wet or muddy. Keep campsites small. Focus activity in areas where vegetation is absent.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-2">3. Dispose of Waste Properly</h4>
              <p className="text-muted-foreground">
                Pack it in, pack it out. Inspect your campsite and rest areas for trash or spilled foods. Pack out all trash, leftover food, and litter. Deposit solid human waste in catholes dug 6 to 8 inches deep at least 200 feet from water, camp, and trails. Cover and disguise the cathole when finished. Pack out toilet paper and hygiene products. To wash yourself or your dishes, carry water 200 feet away from streams or lakes and use small amounts of biodegradable soap. Scatter strained dishwater.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-2">4. Leave What You Find</h4>
              <p className="text-muted-foreground">
                Preserve the past: examine, but do not touch, cultural or historic structures and artifacts. Leave rocks, plants and other natural objects as you find them. Avoid introducing or transporting non-native species. Do not build structures, furniture, or dig trenches.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-2">5. Minimize Campfire Impacts</h4>
              <p className="text-muted-foreground">
                Campfires can cause lasting impacts to the backcountry. Use a lightweight stove for cooking and enjoy a candle lantern for light. Where fires are permitted, use established fire rings, fire pans, or mound fires. Keep fires small. Only use sticks from the ground that can be broken by hand. Burn all wood and coals to ash, put out campfires completely, then scatter cool ashes.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-2">6. Respect Wildlife</h4>
              <p className="text-muted-foreground">
                Observe wildlife from a distance. Do not follow or approach them. Never feed animals. Feeding wildlife damages their health, alters natural behaviors, and exposes them to predators and other dangers. Protect wildlife and your food by storing rations and trash securely. Control pets at all times, or leave them at home. Avoid wildlife during sensitive times: mating, nesting, raising young, or winter.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-2">7. Be Considerate of Other Visitors</h4>
              <p className="text-muted-foreground">
                Respect other visitors and protect the quality of their experience. Be courteous. Yield to other users on the trail. Step to the downhill side of the trail when encountering pack stock. Take breaks and camp away from trails and other visitors. Let nature's sounds prevail. Avoid loud voices and noises.
              </p>
            </div>
          </div>

          <p className="text-xs text-muted-foreground italic pt-2">
            Source: Leave No Trace Center for Outdoor Ethics (lnt.org)
          </p>
        </div>
      </div>

      {!hasReadLeaveNoTrace && (
        <div className="flex-shrink-0 bg-background border-t border-border p-4 shadow-lg">
          <div className="max-w-2xl mx-auto space-y-3">
            <div className="flex items-start space-x-2">
              <Checkbox 
                id="attest" 
                checked={attestChecked}
                onCheckedChange={(checked) => setAttestChecked(checked === true)}
                className="mt-0.5"
              />
              <Label 
                htmlFor="attest" 
                className="text-sm font-normal cursor-pointer leading-tight"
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
          </div>
        </div>
      )}
      {hasReadLeaveNoTrace && (
        <div className="flex-shrink-0 bg-background border-t border-border p-4 shadow-lg">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-start space-x-2">
              <Checkbox 
                id="attest-readonly" 
                checked={true}
                disabled
                className="mt-0.5"
              />
              <Label 
                htmlFor="attest-readonly" 
                className="text-sm font-normal leading-tight"
              >
                Attest to the Leave No Trace principles
              </Label>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
