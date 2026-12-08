import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { fetchSeasonSettings, updateSeasonSettings } from "@/lib/seasonApi";
import { Snowflake, Sparkles, Loader2 } from "lucide-react";

export default function AdminSeason() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["season", "settings"],
    queryFn: fetchSeasonSettings,
    retry: false,
  });

  const toggleMutation = useMutation({
    mutationFn: (enabled: boolean) => updateSeasonSettings(enabled),
    onSuccess: (res) => {
      queryClient.setQueryData(["season", "settings"], res);
      queryClient.invalidateQueries({ queryKey: ["season", "settings"] });
      toast({
        title: res.christmasMode ? "Christmas Mode Enabled" : "Christmas Mode Disabled",
        description: res.christmasMode
          ? "Snowfall, Santa sleigh, and interactive snow effects are now live on the website."
          : "Seasonal Christmas effects have been turned off across the website.",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Failed to update season mode",
        description: err?.message || "Please make sure the backend server is up to date.",
        variant: "destructive",
      });
    },
  });

  const isChristmasOn = data?.christmasMode ?? true;

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-100">Season &amp; Festive Themes</h1>
        <p className="text-sm text-slate-400 mt-1">
          Control seasonal animations and festive experiences across the Sone Gems storefront.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-sky-500/15 flex items-center justify-center text-sky-400">
                  <Snowflake className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-slate-100">Christmas Mode</CardTitle>
                  <CardDescription className="text-slate-400">
                    Festive snowfall, Santa sleigh &amp; interactive snow
                  </CardDescription>
                </div>
              </div>
              <Badge
                className={
                  isChristmasOn
                    ? "bg-emerald-600/20 text-emerald-400 border-emerald-500/40"
                    : "bg-slate-800 text-slate-400 border-slate-700"
                }
                variant="outline"
              >
                {isChristmasOn ? "Active" : "Off"}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 rounded-lg bg-slate-950/70 border border-slate-800">
              <div>
                <Label className="text-slate-100 text-base font-medium">
                  Enable Christmas Effects
                </Label>
                <p className="text-xs text-slate-400 mt-1">
                  Turn off after the holiday season ends to restore the standard storefront.
                </p>
              </div>
              {isLoading || toggleMutation.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin text-amber-500" />
              ) : (
                <Switch
                  checked={isChristmasOn}
                  onCheckedChange={(checked) => toggleMutation.mutate(checked)}
                />
              )}
            </div>

            <div className="space-y-2 text-sm text-slate-300">
              <p className="font-medium text-slate-200 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-400" /> Included Effects:
              </p>
              <ul className="space-y-1.5 text-xs text-slate-400 list-disc pl-5">
                <li>Gentle falling snow animation across all pages</li>
                <li>Santa Claus &amp; reindeer sleigh gliding across the Navbar and roaming the screen</li>
                <li>Frosted snow accumulation on key headings &amp; navigation bars</li>
                <li>Interactive snow burst whenever visitors click (desktop) or tap (mobile/tablet)</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
