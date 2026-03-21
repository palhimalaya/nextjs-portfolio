'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Loader2, Upload, RefreshCcw } from 'lucide-react';
import { toast } from 'sonner';

interface SiteSettings {
  id: string;
  profileImage: string | null;
  projectsBuiltValue: string | null;
  yearsExperienceValue: string | null;
  clientFocusValue: string | null;
  updatedAt: string;
}

interface HeroValuesPayload {
  projectsBuiltValue: string;
  yearsExperienceValue: string;
  clientFocusValue: string;
}

export default function AdminSiteSettingsPage() {
  const queryClient = useQueryClient();
  const [heroValues, setHeroValues] = useState<HeroValuesPayload>({
    projectsBuiltValue: '10+',
    yearsExperienceValue: '3+',
    clientFocusValue: '100%',
  });

  const { data, isLoading } = useQuery<SiteSettings>({
    queryKey: ['site-settings'],
    queryFn: async () => {
      const res = await fetch('/api/site-settings');
      if (!res.ok) throw new Error('Failed to fetch site settings');
      return res.json();
    },
  });

  const updateSettings = useMutation({
    mutationFn: async (payload: Partial<SiteSettings>) => {
      const res = await fetch('/api/site-settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to update settings');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-settings'] });
      queryClient.invalidateQueries({ queryKey: ['homepage-data'] });
      toast.success('Site settings updated');
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Failed to update settings');
    },
  });

  const handleUpload = async (file: File) => {
    try {
      const formData = new FormData();
      formData.append('files', file);

      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!uploadRes.ok) {
        const error = await uploadRes.json();
        throw new Error(error.error || 'Upload failed');
      }

      const uploaded = await uploadRes.json();
      const imageUrl = uploaded.files?.[0]?.url;

      if (!imageUrl) {
        throw new Error('Upload did not return image URL');
      }

      await updateSettings.mutateAsync({ profileImage: imageUrl });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to upload image');
    }
  };

  useEffect(() => {
    if (!data) return;

    setHeroValues({
      projectsBuiltValue: data.projectsBuiltValue ?? '10+',
      yearsExperienceValue: data.yearsExperienceValue ?? '3+',
      clientFocusValue: data.clientFocusValue ?? '100%',
    });
  }, [data]);

  const handleSaveHeroValues = () => {
    updateSettings.mutate(heroValues);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Site Settings</h2>
        <p className="text-muted-foreground">Manage homepage branding image independent of user avatars.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Homepage Profile Image</CardTitle>
          <CardDescription>
            This image is shown in the landing hero. If not set, the default image is used.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative h-64 w-52 overflow-hidden rounded-2xl border bg-muted">
            <Image
              src={data?.profileImage || '/profile.png'}
              alt="Homepage profile"
              fill
              className="object-cover"
              unoptimized
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <label>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    handleUpload(file);
                    e.currentTarget.value = '';
                  }
                }}
              />
              <Button type="button" variant="outline" asChild disabled={updateSettings.isPending}>
                <span>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload New Image
                </span>
              </Button>
            </label>

            <Button
              type="button"
              variant="ghost"
              onClick={() => updateSettings.mutate({ profileImage: null })}
              disabled={updateSettings.isPending || !data?.profileImage}
            >
              <RefreshCcw className="mr-2 h-4 w-4" />
              Use Default
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Homepage Hero Stats</CardTitle>
          <CardDescription>
            Update the values shown in the three summary cards under your hero heading.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="projects-value">Projects Built Value</Label>
              <Input
                id="projects-value"
                value={heroValues.projectsBuiltValue}
                onChange={(e) => setHeroValues((prev) => ({ ...prev, projectsBuiltValue: e.target.value }))}
                placeholder="10+"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="experience-value">Years Experience Value</Label>
              <Input
                id="experience-value"
                value={heroValues.yearsExperienceValue}
                onChange={(e) => setHeroValues((prev) => ({ ...prev, yearsExperienceValue: e.target.value }))}
                placeholder="3+"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="client-value">Client Focus Value</Label>
              <Input
                id="client-value"
                value={heroValues.clientFocusValue}
                onChange={(e) => setHeroValues((prev) => ({ ...prev, clientFocusValue: e.target.value }))}
                placeholder="100%"
              />
            </div>
          </div>

          <Button type="button" onClick={handleSaveHeroValues} disabled={updateSettings.isPending}>
            {updateSettings.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Hero Values'
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
