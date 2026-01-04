import { FC, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/Dialog';

import { Button } from '@/components/ui/Button';
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandInput,
  CommandList,
} from '@/components/ui/Command';
import { DynamicIcon } from '@/components/ui/DynamicIcon';

import { useGetAvailableModules } from '@/services/api/modula';
import {
  ModuleAction,
  ModuleTrigger,
  ModuleShortInfoDTO,
} from '@/services/api/modula/types';

type ReplaceStepDialogProps = {
  open: boolean;
  onClose: () => void;
  nodeId: string;
  nodeType: 'ACTION' | 'TRIGGER_WEBHOOK';
  onReplace: (
    module: ModuleShortInfoDTO,
    handler: ModuleAction | ModuleTrigger
  ) => void;
};

export const ReplaceStepDialog: FC<ReplaceStepDialogProps> = ({
  open,
  onClose,
  onReplace,
  nodeType,
}) => {
  const { data, isPending } = useGetAvailableModules();

  const [selectedModule, setSelectedModule] =
    useState<ModuleShortInfoDTO | null>(null);

  const handleModuleSelect = (module: ModuleShortInfoDTO) => {
    setSelectedModule(module);
  };

  const handleHandlerSelect = (handler: ModuleAction | ModuleTrigger) => {
    if (!selectedModule) return;

    onReplace(selectedModule, handler);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-[500px] p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle className="text-lg font-normal">
            Заменить шаг
          </DialogTitle>
        </DialogHeader>

        {!selectedModule && (
          <div className="p-4">
            {isPending ? (
              <p className="text-center text-sm">Загрузка модулей...</p>
            ) : (
              <Command>
                <CommandInput placeholder="Поиск по модулям..." />
                <CommandList className="max-h-80 overflow-auto mt-2">
                  <CommandGroup>
                    {data?.map((module) => (
                      <CommandItem
                        key={module.id}
                        value={module.name}
                        onSelect={() => handleModuleSelect(module)}
                        className="flex gap-3 items-center py-2"
                      >
                        <DynamicIcon
                          iconPath={module.iconPath || 'default_icon.svg'}
                          size={28}
                          color="white"
                        />
                        <div>
                          <div className="font-medium">
                            {module.label || module.name}
                          </div>
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            )}
          </div>
        )}

        {selectedModule && (
          <div className="p-4">
            <Button
              variant="ghost"
              className="mb-3"
              onClick={() => setSelectedModule(null)}
            >
              ← Назад
            </Button>

            {/* Заголовок модуля с иконкой */}
            <div className="flex gap-3 items-center mb-4 p-2 rounded-lg bg-gray-50">
              <DynamicIcon
                iconPath={selectedModule.iconPath || 'default_icon.svg'}
                size={24}
                color="white"
              />
              <div>
                <div className="font-semibold">
                  {selectedModule.label || selectedModule.name}
                </div>
                <div className="text-xs opacity-70">
                  {nodeType === 'ACTION' ? 'Действия' : 'Триггеры'}
                </div>
              </div>
            </div>

            <div className="space-y-2 max-h-80 overflow-auto">
              {nodeType === 'ACTION' &&
                selectedModule.actions?.map((action) => (
                  <div
                    key={action.id}
                    className="flex gap-3 items-center p-3 rounded border hover:bg-gray-50 cursor-pointer"
                    onClick={() => handleHandlerSelect(action)}
                  >
                    <div className="flex-shrink-0 w-8 h-8 rounded-md bg-blue-100 flex items-center justify-center">
                      <DynamicIcon
                        iconPath={action.iconPath || selectedModule.iconPath || 'default_icon.svg'}
                        size={16}
                        color="white"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{action.label}</div>
                      <div className="text-xs opacity-70 truncate">{action.name}</div>
                    </div>
                  </div>
                ))}

              {nodeType === 'TRIGGER_WEBHOOK' &&
                selectedModule.triggers?.map((trigger) => (
                  <div
                    key={trigger.id}
                    className="flex gap-3 items-center p-3 rounded border hover:bg-gray-50 cursor-pointer"
                    onClick={() => handleHandlerSelect(trigger)}
                  >
                    <div className="flex-shrink-0 w-8 h-8 rounded-md bg-green-100 flex items-center justify-center">
                      <DynamicIcon
                        iconPath={trigger.iconPath || selectedModule.iconPath || 'default_icon.svg'}
                        size={16}
                        color="white"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{trigger.label}</div>
                      <div className="text-xs opacity-70 truncate">{trigger.name}</div>
                    </div>
                  </div>
                ))}

              {nodeType === 'ACTION' &&
                (!selectedModule.actions ||
                  selectedModule.actions.length === 0) && (
                  <div className="text-center text-sm text-gray-500 py-4">
                    Нет доступных действий
                  </div>
                )}

              {nodeType === 'TRIGGER_WEBHOOK' &&
                (!selectedModule.triggers ||
                  selectedModule.triggers.length === 0) && (
                  <div className="text-center text-sm text-gray-500 py-4">
                    Нет доступных триггеров
                  </div>
                )}
            </div>
          </div>
        )}

        <DialogFooter className="px-6 py-3 border-t">
          <Button variant="ghost" onClick={onClose}>
            Отмена
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};