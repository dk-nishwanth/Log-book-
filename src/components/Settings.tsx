import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Separator } from "./ui/separator";
import { User, Bell, Shield, Database } from "lucide-react";
import { getSettings, saveSettings, type AppSettings } from "../utils/settings";

export function Settings() {
  const [appSettings, setAppSettings] = useState<AppSettings>({});

  useEffect(() => {
    setAppSettings(getSettings());
  }, []);

  const updateField = (key: keyof AppSettings, value: any) => {
    const next = { ...appSettings, [key]: value };
    setAppSettings(next);
    saveSettings(next);
  };

  const addProgram = () => {
    const list = [...(appSettings.programs || []), { name: "", intake: undefined, studentsEligible: undefined }];
    updateField("programs", list);
  };

  const updateProgram = (idx: number, key: "name" | "intake" | "studentsEligible", value: any) => {
    const list = [...(appSettings.programs || [])];
    const item = { ...(list[idx] || { name: "" }) } as any;
    item[key] = key === "name" ? value : (value === "" ? undefined : Number(value));
    list[idx] = item;
    updateField("programs", list);
  };

  const removeProgram = (idx: number) => {
    const list = [...(appSettings.programs || [])];
    list.splice(idx, 1);
    updateField("programs", list);
  };
  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Settings</h1>
        <p className="text-muted-foreground">
          Manage your application preferences and account settings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* KPI Denominators */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Program & Denominator Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Default Intake</Label>
                <Input type="number" value={appSettings.defaultIntake ?? ""} onChange={(e)=> updateField("defaultIntake", e.target.value === "" ? undefined : Number(e.target.value))} />
              </div>
              <div>
                <Label>Default Students Eligible</Label>
                <Input type="number" value={appSettings.defaultStudentsEligible ?? ""} onChange={(e)=> updateField("defaultStudentsEligible", e.target.value === "" ? undefined : Number(e.target.value))} />
              </div>
              <div className="flex items-end">
                <Button variant="outline" onClick={addProgram}>Add Program</Button>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              {(appSettings.programs || []).length === 0 && (
                <p className="text-sm text-muted-foreground">No programs added. Use "Add Program" to configure per-program denominators.</p>
              )}
              {(appSettings.programs || []).map((p, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
                  <div className="md:col-span-2">
                    <Label>Program Name</Label>
                    <Input value={p.name} onChange={(e)=> updateProgram(idx, "name", e.target.value)} placeholder="e.g., CSE AY 2024-25" />
                  </div>
                  <div>
                    <Label>Intake</Label>
                    <Input type="number" value={p.intake ?? ""} onChange={(e)=> updateProgram(idx, "intake", e.target.value)} />
                  </div>
                  <div>
                    <Label>Students Eligible</Label>
                    <Input type="number" value={p.studentsEligible ?? ""} onChange={(e)=> updateProgram(idx, "studentsEligible", e.target.value)} />
                  </div>
                  <div className="md:col-span-2 flex gap-2">
                    <Button variant="outline" onClick={()=> saveSettings(appSettings)}>Save</Button>
                    <Button variant="destructive" onClick={()=> removeProgram(idx)}>Remove</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        {/* Profile Settings */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Profile Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" defaultValue="Administrator" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" defaultValue="admin@stafflogbook.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="institution">Institution</Label>
              <Input id="institution" defaultValue="University College" />
            </div>
            <Button className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800">
              Update Profile
            </Button>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Email Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive email updates for new log entries
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Weekly Reports</Label>
                <p className="text-sm text-muted-foreground">
                  Get weekly summary reports via email
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>System Alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Important system notifications
                </p>
              </div>
              <Switch defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Current Password</Label>
              <Input id="current-password" type="password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input id="new-password" type="password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <Input id="confirm-password" type="password" />
            </div>
            <Button variant="outline" className="w-full">
              Change Password
            </Button>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Data Management
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Export Data</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Download all your logbook data in various formats
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">Export CSV</Button>
                  <Button variant="outline" size="sm">Export PDF</Button>
                </div>
              </div>
              <Separator />
              <div>
                <h4 className="font-medium mb-2 text-destructive">Danger Zone</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Permanently delete all data. This action cannot be undone.
                </p>
                <Button variant="destructive" size="sm">
                  Delete All Data
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Application Info */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Application Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <Label>Version</Label>
              <p className="text-muted-foreground">1.0.0</p>
            </div>
            <div>
              <Label>Last Updated</Label>
              <p className="text-muted-foreground">December 8, 2024</p>
            </div>
            <div>
              <Label>Support</Label>
              <p className="text-muted-foreground">support@stafflogbook.com</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}