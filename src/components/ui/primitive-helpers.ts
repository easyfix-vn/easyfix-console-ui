import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";

export const AlertDialogCreateHandle: typeof AlertDialogPrimitive.createHandle = AlertDialogPrimitive.createHandle;
export const useAutocompleteFilter: typeof AutocompletePrimitive.useFilter = AutocompletePrimitive.useFilter;
export const CommandCreateHandle: typeof DialogPrimitive.createHandle = DialogPrimitive.createHandle;
export const DialogCreateHandle: typeof DialogPrimitive.createHandle = DialogPrimitive.createHandle;
export const DrawerCreateHandle: typeof DrawerPrimitive.createHandle = DrawerPrimitive.createHandle;
export const MenuCreateHandle: typeof MenuPrimitive.createHandle = MenuPrimitive.createHandle;
export const PopoverCreateHandle: typeof PopoverPrimitive.createHandle = PopoverPrimitive.createHandle;
export const TooltipCreateHandle: typeof TooltipPrimitive.createHandle = TooltipPrimitive.createHandle;
