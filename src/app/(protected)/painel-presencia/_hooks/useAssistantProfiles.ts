/**
 * Hook que gerencia perfis do assistente: listagem, seleção, criação, edição e salvamento.
 *
 * @module useAssistantProfiles
 * @author presencia.com.br
 */
'use client';

import {
    createProfileAction,
    deleteProfileAction,
    getAllProfilesAction,
    getDefaultProfileAction,
    getProfileAction,
    setDefaultProfileAction,
    updateProfileAction,
} from '@/actions/assistant';
import type { AssistantProfileDTO, AssistantProfileListItem } from '@/api/assistant';
import { handleError, showToast } from '@/lib/errors/handler';
import { Assistant as AssistantMessages } from '@/lib/errors/messages';
import { useCallback, useEffect, useState } from 'react';
import { defaultProfilePayload, normalizeProfile } from '../_utils/constants';

export type TabId = 'basic' | 'linguistic' | 'intentions' | 'principles';

export function useAssistantProfiles() {
    const [profileList, setProfileList] = useState<AssistantProfileListItem[]>([]);
    const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
    const [profile, setProfile] = useState<AssistantProfileDTO | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [isCreatingNewProfile, setIsCreatingNewProfile] = useState(false);
    const [activeTab, setActiveTab] = useState<TabId>('basic');

    const fetchProfileList = useCallback(async () => {
        try {
            const list = await getAllProfilesAction();
            setProfileList(list);
            return list;
        } catch {
            handleError(new Error(AssistantMessages.loadError), { toast: true });
            return [];
        }
    }, []);

    const loadInitial = useCallback(async () => {
        try {
            setLoading(true);
            setLoadError(null);
            const [list, defaultData] = await Promise.all([
                getAllProfilesAction(),
                getDefaultProfileAction(),
            ]);
            setProfileList(list);
            if (list.length === 0) {
                setProfile(null);
                setSelectedProfileId(null);
                setIsCreatingNewProfile(false);
                return;
            }
            setProfile(normalizeProfile(defaultData));
            const defaultItem = list.find(item => item.isDefault);
            setSelectedProfileId(defaultItem?.id ?? list[0]?.id ?? null);
        } catch (error) {
            handleError(error, {
                toast: true,
                message: AssistantMessages.loadError,
            });
            setLoadError(AssistantMessages.loadError);
            setProfileList([]);
            setProfile(null);
            setSelectedProfileId(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadInitial();
    }, [loadInitial]);

    const handleSelectProfile = useCallback(
        async (id: string) => {
            if (id === selectedProfileId && !isCreatingNewProfile) return;
            setIsCreatingNewProfile(false);
            const defaultId = profileList.find(p => p.isDefault)?.id;
            try {
                setLoading(true);
                const data =
                    id === defaultId ? await getDefaultProfileAction() : await getProfileAction(id);
                setProfile(normalizeProfile(data));
                setSelectedProfileId(id);
            } catch (error) {
                handleError(error, { toast: true, message: AssistantMessages.loadProfileError });
                setLoadError(AssistantMessages.loadProfileError);
            } finally {
                setLoading(false);
            }
        },
        [profileList, selectedProfileId, isCreatingNewProfile],
    );

    const startCreateMode = useCallback(() => {
        setIsCreatingNewProfile(true);
        setSelectedProfileId(null);
        setProfile(normalizeProfile({ ...defaultProfilePayload }));
    }, []);

    const cancelCreateMode = useCallback(() => {
        setIsCreatingNewProfile(false);
        showToast({
            title: 'Alterações descartadas',
            message: AssistantMessages.discardNew,
            variant: 'default',
        });
        if (profileList.length > 0) {
            const defaultItem = profileList.find(p => p.isDefault);
            const idToSelect = defaultItem?.id ?? profileList[0]?.id ?? null;
            if (idToSelect) handleSelectProfile(idToSelect);
        } else {
            setProfile(null);
            setSelectedProfileId(null);
        }
    }, [profileList, handleSelectProfile]);

    const discardEditChanges = useCallback(async () => {
        if (selectedProfileId == null) return;
        const defaultId = profileList.find(p => p.isDefault)?.id;
        try {
            setLoading(true);
            const data =
                selectedProfileId === defaultId
                    ? await getDefaultProfileAction()
                    : await getProfileAction(selectedProfileId);
            setProfile(normalizeProfile(data));
            showToast({
                title: 'Alterações descartadas',
                message: AssistantMessages.discardEdit,
                variant: 'default',
            });
        } catch (error) {
            handleError(error, { toast: true, message: AssistantMessages.loadProfileError });
        } finally {
            setLoading(false);
        }
    }, [selectedProfileId, profileList]);

    const handleSetDefault = useCallback(
        async (id: string) => {
            try {
                await setDefaultProfileAction(id);
                const list = await fetchProfileList();
                const defaultItem = list.find(item => item.isDefault);
                if (defaultItem) {
                    const data = await getDefaultProfileAction();
                    setProfile(normalizeProfile(data));
                    setSelectedProfileId(defaultItem.id);
                }
            } catch (error) {
                handleError(error, { toast: true, message: AssistantMessages.setDefaultError });
            }
        },
        [fetchProfileList],
    );

    const handleDeleteProfile = useCallback(
        async (id: string) => {
            try {
                await deleteProfileAction(id);
                const list = await fetchProfileList();
                if (list.length === 0) {
                    setProfile(null);
                    setSelectedProfileId(null);
                    return;
                }
                const defaultItem = list.find(p => p.isDefault);
                const newDefaultId = defaultItem?.id ?? list[0]?.id ?? null;
                if (selectedProfileId === id) {
                    const data = newDefaultId ? await getProfileAction(newDefaultId) : null;
                    setProfile(normalizeProfile(data));
                    setSelectedProfileId(newDefaultId);
                }
            } catch (error) {
                handleError(error, { toast: true });
            }
        },
        [fetchProfileList, selectedProfileId],
    );

    const defaultProfileId = profileList.find(p => p.isDefault)?.id ?? null;

    const handleSave = useCallback(async () => {
        if (!profile) return;
        if (isCreatingNewProfile) {
            if (!profile.name.trim()) {
                showToast({
                    title: 'Atenção',
                    message: AssistantMessages.nameRequired,
                    variant: 'warning',
                });
                return;
            }
            try {
                setSaving(true);
                const id = crypto.randomUUID();
                await createProfileAction(id, profile);
                showToast({
                    title: 'Sucesso',
                    message: AssistantMessages.createSuccess,
                    variant: 'success',
                });
                const list = await fetchProfileList();
                const created = list.find(p => p.id === id) ?? list[list.length - 1];
                if (created) {
                    const data = await getProfileAction(created.id);
                    setProfile(normalizeProfile(data));
                    setSelectedProfileId(created.id);
                }
                setIsCreatingNewProfile(false);
            } catch (error) {
                handleError(error, {
                    toast: true,
                    message: AssistantMessages.saveError,
                });
            } finally {
                setSaving(false);
            }
            return;
        }
        if (selectedProfileId == null || selectedProfileId === defaultProfileId) return;
        try {
            setSaving(true);
            await updateProfileAction(selectedProfileId, profile);
            showToast({
                title: 'Sucesso',
                message: AssistantMessages.saveSuccess,
                variant: 'success',
            });
            await fetchProfileList();
        } catch (error) {
            handleError(error, { toast: true, message: AssistantMessages.saveError });
        } finally {
            setSaving(false);
        }
    }, [profile, selectedProfileId, defaultProfileId, isCreatingNewProfile, fetchProfileList]);

    const updateField = useCallback(
        <K extends keyof AssistantProfileDTO>(field: K, value: AssistantProfileDTO[K]) => {
            if (!profile) return;
            setProfile(prev => (prev ? { ...prev, [field]: value } : prev));
        },
        [profile],
    );

    const updateLinguisticTrait = useCallback(
        (trait: keyof AssistantProfileDTO['linguisticTraits'], value: string[]) => {
            if (!profile) return;
            const base = profile.linguisticTraits ?? defaultProfilePayload.linguisticTraits;
            setProfile({
                ...profile,
                linguisticTraits: {
                    ...base,
                    [trait]: value,
                },
            });
        },
        [profile],
    );

    return {
        profileList,
        selectedProfileId,
        profile,
        loading,
        loadError,
        saving,
        loadInitial,
        fetchProfileList,
        handleSelectProfile,
        handleSetDefault,
        handleDeleteProfile,
        handleSave,
        updateField,
        updateLinguisticTrait,
        activeTab,
        setActiveTab,
        isCreatingNewProfile,
        startCreateMode,
        cancelCreateMode,
        discardEditChanges,
        defaultProfileId,
    };
}
