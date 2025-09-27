import { Flag } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

interface SavedDiscoveredButtonProps {
  isSaved: boolean
  isDiscovered: boolean
  onToggle: () => void
  className?: string
}

/**
 * Compact button that cycles through saved/discovered states with a flag icon
 * - Neither: Regular flag (default)
 * - Saved: Blue filled flag
 * - Discovered: Green filled flag  
 * - Both: Brown filled flag
 */
export default function SavedDiscoveredButton({ 
  isSaved, 
  isDiscovered, 
  onToggle, 
  className = '' 
}: SavedDiscoveredButtonProps) {
  // Determine current state and next action
  const getStateInfo = () => {
    if (isSaved && isDiscovered) {
      return {
        icon: <Flag size={14} weight="fill" className="text-[#965716]" />,
        tooltip: "Saved & Discovered",
        nextAction: "Click to clear"
      }
    } else if (isDiscovered) {
      return {
        icon: <Flag size={14} weight="fill" className="text-[#036939]" />,
        tooltip: "Discovered",
        nextAction: "Click to add Saved"
      }
    } else if (isSaved) {
      return {
        icon: <Flag size={14} weight="fill" className="text-[#0D3F5F]" />,
        tooltip: "Saved",
        nextAction: "Click to add Discovered"
      }
    } else {
      return {
        icon: <Flag size={14} weight="regular" />,
        tooltip: "Click to Save",
        nextAction: "Click to Save"
      }
    }
  }

  const { icon, tooltip } = getStateInfo()

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={`h-6 w-6 p-0 hover:bg-background/80 ${className}`}
          onClick={(e) => {
            e.stopPropagation()
            onToggle()
          }}
        >
          {icon}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p className="text-xs">{tooltip}</p>
      </TooltipContent>
    </Tooltip>
  )
}