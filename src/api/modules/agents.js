import { supabase } from '@/lib/supabase';
import { getCurrentOrgId } from './auth.js';

export const agents = {
    listConversations: async ({ agent_name }) => {
        const { data, error } = await supabase
            .from('qa_sessions')
            .select('*')
            .eq('org_id', getCurrentOrgId())
            .order('updated_at', { ascending: false });

        if (error) throw error;

        // Map existing QA sessions to conversation format
        return data.map(session => ({
            id: session.id,
            messages: session.messages_json,
            metadata: session.metadata_json,
            updated_at: session.updated_at
        }));
    },

    getConversation: async (id) => {
        const { data, error } = await supabase
            .from('qa_sessions')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        return {
            id: data.id,
            messages: data.messages_json,
            metadata: data.metadata_json,
            updated_at: data.updated_at
        };
    },

    createConversation: async ({ agent_name, metadata }) => {
        const { data, error } = await supabase
            .from('qa_sessions')
            .insert({
                org_id: getCurrentOrgId(),
                messages_json: [],
                metadata_json: metadata,
                session_name: metadata?.name || 'New Conversation'
            })
            .select()
            .single();

        if (error) throw error;
        return {
            id: data.id,
            messages: [],
            metadata: metadata
        };
    },

    addMessage: async (conversation, message) => {
        // 1. Update local state representation
        const updatedMessages = [...(conversation.messages || []), message];

        // 2. Perform RAG Search / Chat
        if (message.role === 'user') {
            await supabase
                .from('qa_sessions')
                .update({
                    messages_json: updatedMessages
                })
                .eq('id', conversation.id);

            // Import dataClient dynamically to avoid circular dependency
            import('../dataClient.js').then(async ({ data: client }) => {
                try {
                    const response = await client.functions.invoke('contextualSemanticSearch', {
                        query: message.content,
                        conversation_context: conversation.messages,
                        knowledge_source_id: null, // Global search
                        top_k: 5
                    });

                    // Add assistant response
                    const assistantMsg = {
                        role: 'assistant',
                        content: response.data.answer || response.data.search_summary || "I couldn't find an answer."
                    };

                    const finalMessages = [...updatedMessages, assistantMsg];

                    await supabase
                        .from('qa_sessions')
                        .update({
                            messages_json: finalMessages
                        })
                        .eq('id', conversation.id);

                } catch (err) {
                    console.error("AI Response failed", err);
                }
            });
        }

        return updatedMessages;
    },

    subscribeToConversation: (id, callback) => {
        const channel = supabase
            .channel(`qa-session-${id}`)
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'qa_sessions',
                    filter: `id=eq.${id}`
                },
                (payload) => {
                    callback({
                        messages: payload.new.messages_json,
                        metadata: payload.new.metadata_json
                    });
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }
};
