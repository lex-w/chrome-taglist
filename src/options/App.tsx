import { useState, useEffect } from 'react';
import { Download, FolderOpen, Settings as SettingsIcon } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { GroupManager } from './components/GroupManager';
import { ImportExport } from './components/ImportExport';
import { SettingsPanel } from './components/SettingsPanel';
import { useStorage } from '@/shared/hooks/useStorage';
import { applyAppearance } from '@/shared/styles/appStyle';

export default function App() {
  const [activeTab, setActiveTab] = useState('groups');
  const { groups, settings, createGroup, updateGroup, deleteGroup, updateSettings } = useStorage();

  useEffect(() => {
    applyAppearance(settings.theme, settings.appStyle);
  }, [settings.theme, settings.appStyle]);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-6">网站管理器设置</h1>

        <Tabs value={activeTab} onValueChange={setActiveTab} orientation="vertical" className="flex-row">
          <TabsList className="h-fit flex-col w-48 mr-4">
            <TabsTrigger value="groups" className="w-full justify-start">
              <FolderOpen className="w-4 h-4 mr-2" />
              分组管理
            </TabsTrigger>
            <TabsTrigger value="import-export" className="w-full justify-start">
              <Download className="w-4 h-4 mr-2" />
              导入导出
            </TabsTrigger>
            <TabsTrigger value="settings" className="w-full justify-start">
              <SettingsIcon className="w-4 h-4 mr-2" />
              设置
            </TabsTrigger>
          </TabsList>

          <Card className="flex-1">
            <CardContent className="p-6">
              <TabsContent value="groups">
                <GroupManager
                  groups={groups}
                  onCreateGroup={createGroup}
                  onUpdateGroup={updateGroup}
                  onDeleteGroup={deleteGroup}
                />
              </TabsContent>

              <TabsContent value="import-export">
                <ImportExport />
              </TabsContent>

              <TabsContent value="settings">
                <SettingsPanel
                  settings={settings}
                  onUpdateSettings={updateSettings}
                />
              </TabsContent>
            </CardContent>
          </Card>
        </Tabs>
      </div>
    </div>
  );
}
