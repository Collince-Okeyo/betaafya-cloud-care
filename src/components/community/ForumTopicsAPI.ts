
import { supabase } from '@/lib/supabase';

export interface ForumTopic {
  id: string;
  title: string;
  description: string | null;
  created_by: string;
  created_at: string;
  message_count: number;
}

export interface ForumMessage {
  id: string;
  topic_id: string;
  content: string;
  sender_id: string;
  created_at: string;
  sender_name?: string;
}

// Get all forum topics
export const getForumTopics = async (): Promise<ForumTopic[]> => {
  try {
    const { data, error } = await supabase
      .from('forum_topics')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching forum topics:', error);
      throw error;
    }
    
    return data || [];
  } catch (error) {
    console.error('Error in getForumTopics:', error);
    throw error;
  }
};

// Get messages for a specific topic
export const getTopicMessages = async (topicId: string): Promise<ForumMessage[]> => {
  try {
    const { data: messages, error } = await supabase
      .from('forum_messages')
      .select(`
        *,
        profiles:sender_id (
          first_name,
          last_name
        )
      `)
      .eq('topic_id', topicId)
      .order('created_at', { ascending: true });
    
    if (error) {
      console.error('Error fetching forum messages:', error);
      throw error;
    }
    
    // Transform the data to include sender name
    return (messages || []).map(message => ({
      id: message.id,
      topic_id: message.topic_id,
      content: message.content,
      sender_id: message.sender_id,
      created_at: message.created_at,
      sender_name: message.profiles ? 
        `Dr. ${message.profiles.first_name} ${message.profiles.last_name}` : 
        'Unknown Doctor'
    }));
  } catch (error) {
    console.error('Error in getTopicMessages:', error);
    throw error;
  }
};

// Create a new forum topic
export const createForumTopic = async (title: string, description: string): Promise<ForumTopic> => {
  try {
    const { data, error } = await supabase
      .from('forum_topics')
      .insert([
        { title, description }
      ])
      .select()
      .single();
    
    if (error) {
      console.error('Error creating forum topic:', error);
      throw error;
    }
    
    return data;
  } catch (error) {
    console.error('Error in createForumTopic:', error);
    throw error;
  }
};

// Add a message to a topic
export const addMessageToTopic = async (topicId: string, content: string): Promise<ForumMessage> => {
  try {
    // First, add the message
    const { data, error } = await supabase
      .from('forum_messages')
      .insert([
        { topic_id: topicId, content }
      ])
      .select()
      .single();
    
    if (error) {
      console.error('Error adding message to topic:', error);
      throw error;
    }
    
    // Then, increment the message count in the topic
    await supabase.rpc('increment_topic_message_count', { topic_id: topicId });
    
    return data;
  } catch (error) {
    console.error('Error in addMessageToTopic:', error);
    throw error;
  }
};

// Get a forum topic by ID
export const getForumTopicById = async (topicId: string): Promise<ForumTopic> => {
  try {
    const { data, error } = await supabase
      .from('forum_topics')
      .select(`
        *,
        profiles:created_by (
          first_name,
          last_name
        )
      `)
      .eq('id', topicId)
      .single();
    
    if (error) {
      console.error('Error fetching forum topic:', error);
      throw error;
    }
    
    return {
      ...data,
      creator_name: data.profiles ? 
        `Dr. ${data.profiles.first_name} ${data.profiles.last_name}` : 
        'Unknown Doctor'
    };
  } catch (error) {
    console.error('Error in getForumTopicById:', error);
    throw error;
  }
};
